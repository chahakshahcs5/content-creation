import io
import os
import tempfile
import zipfile
import shutil
import logging
from typing import Optional, List, Tuple
from dataclasses import dataclass
import cv2
import numpy as np
import fitz  # PyMuPDF
from PIL import Image, ImageDraw, ImageFont

logger = logging.getLogger(__name__)

@dataclass
class WatermarkConfig:
    search_margin_x: int = 400
    search_margin_y: int = 120
    watermark_padding: int = 6
    pixel_threshold: int = 22
    pdf_dpi_scale: float = 3.5
    inpaint_radius: int = 3
    min_watermark_area: int = 400
    min_component_area: int = 18
    max_component_area_ratio: float = 0.25
    text_match_threshold: float = 0.45
    text_luma_threshold: int = 210
    roi_bottom_bias: float = 0.35
    roi_right_bias: float = 0.45
    dilate_iterations: int = 1
    close_iterations: int = 1
    use_patch_heal: bool = True
    debug: bool = False

class WatermarkRemoverEngine:
    WATERMARK_TEXT = "NotebookLM"

    def __init__(self, config: Optional[WatermarkConfig] = None):
        self.config = config or WatermarkConfig()
        self._template_cache = {}

    def _render_text_template(self, height: int) -> np.ndarray:
        key = max(10, int(height))
        if key in self._template_cache:
            return self._template_cache[key]

        font_size = max(12, int(key * 1.15))
        canvas_w = max(180, font_size * 14)
        canvas_h = max(40, font_size * 3)

        img = Image.new('L', (canvas_w, canvas_h), 255)
        draw = ImageDraw.Draw(img)

        font = None
        candidates = [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/dejavu-sans-fonts/DejaVuSans.ttf",
            "/usr/share/fonts/TTF/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
            "/usr/share/fonts/msttcore/arial.ttf",
            "/Library/Fonts/Arial.ttf",
            "/System/Library/Fonts/Supplemental/Arial.ttf",
            "C:/Windows/Fonts/arial.ttf",
        ]
        for path in candidates:
            try:
                font = ImageFont.truetype(path, font_size)
                break
            except Exception:
                continue
        if font is None:
            font = ImageFont.load_default()

        bbox = draw.textbbox((0, 0), self.WATERMARK_TEXT, font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        x = 8
        y = max(4, (canvas_h - th) // 2 - bbox[1])
        draw.text((x, y), self.WATERMARK_TEXT, fill=0, font=font)

        arr = np.array(img)
        _, binary = cv2.threshold(arr, 200, 255, cv2.THRESH_BINARY_INV)
        ys, xs = np.where(binary > 0)
        if len(xs) == 0 or len(ys) == 0:
            tpl = np.zeros((10, 80), dtype=np.uint8)
        else:
            tpl = binary[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

        self._template_cache[key] = tpl
        return tpl

    def _is_light_background(self, gray: np.ndarray) -> bool:
        h, w = gray.shape[:2]
        border = max(2, min(h, w) // 20)
        edge_pixels = np.concatenate([
            gray[:border, :].ravel(),
            gray[-border:, :].ravel(),
            gray[:, :border].ravel(),
            gray[:, -border:].ravel(),
        ])
        return float(np.median(edge_pixels)) >= 128

    def _template_match_text(self, roi_bgr: np.ndarray) -> Tuple[Optional[Tuple[int, int, int, int]], float]:
        h, w = roi_bgr.shape[:2]
        if h < 20 or w < 80:
            return None, 0.0

        gray = cv2.cvtColor(roi_bgr, cv2.COLOR_BGR2GRAY)
        light_bg = self._is_light_background(gray)
        gray_eq = cv2.equalizeHist(gray)

        best_score = 0.0
        best_box = None

        for text_h in range(max(14, h // 5), max(18, min(h - 2, h // 2 + 20)), 3):
            tpl = self._render_text_template(text_h)
            th, tw = tpl.shape[:2]
            if th >= h or tw >= w:
                continue

            result = cv2.matchTemplate(gray_eq, tpl, cv2.TM_CCOEFF_NORMED)
            min_val, max_val, min_loc, max_loc = cv2.minMaxLoc(result)
            match_val, match_loc = (-min_val, min_loc) if light_bg else (max_val, max_loc)

            if match_val > best_score:
                x, y = match_loc
                best_score = float(match_val)
                best_box = (x, y, tw, th)

        if best_score < self.config.text_match_threshold:
            return None, best_score
        return best_box, best_score

    def _extract_candidates(self, roi_bgr: np.ndarray) -> np.ndarray:
        gray = cv2.cvtColor(roi_bgr, cv2.COLOR_BGR2GRAY)
        light_bg = self._is_light_background(gray)

        ksize = max(15, min(41, ((min(gray.shape[:2]) // 5) | 1)))
        bg = cv2.medianBlur(gray, ksize)

        if light_bg:
            diff = cv2.subtract(bg, gray)
            luma_mask = np.where(gray < self.config.text_luma_threshold, 255, 0).astype(np.uint8)
        else:
            diff = cv2.subtract(gray, bg)
            luma_mask = np.where(gray > (255 - self.config.text_luma_threshold), 255, 0).astype(np.uint8)

        _, diff_mask = cv2.threshold(diff, self.config.pixel_threshold, 255, cv2.THRESH_BINARY)
        mask = cv2.bitwise_and(luma_mask, diff_mask)

        h, w = gray.shape[:2]
        geom = np.zeros_like(mask)
        x0 = int(w * self.config.roi_right_bias)
        y0 = int(h * self.config.roi_bottom_bias)
        geom[y0:h, x0:w] = 255
        mask = cv2.bitwise_and(mask, geom)

        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kernel, iterations=self.config.close_iterations)
        mask = cv2.dilate(mask, kernel, iterations=self.config.dilate_iterations)
        return mask

    def _component_boxes_from_mask(self, mask: np.ndarray) -> List[Tuple[int, int, int, int, int]]:
        n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
        h, w = mask.shape[:2]
        out = []
        for i in range(1, n):
            x, y, cw, ch, area = stats[i]
            if area < self.config.min_component_area or area > int(h * w * self.config.max_component_area_ratio):
                continue
            out.append((int(x), int(y), int(cw), int(ch), int(area)))
        return out

    def _find_icon_like_component(self, comps: List[Tuple[int, int, int, int, int]], text_box: Tuple[int, int, int, int], roi_shape) -> Optional[Tuple[int, int, int, int]]:
        tx, ty, tw, th = text_box
        best = None
        best_score = -1e9
        h, w = roi_shape[:2]

        for x, y, cw, ch, area in comps:
            cx = x + cw / 2
            cy = y + ch / 2
            text_cy = ty + th / 2
            if cx >= tx or abs(cy - text_cy) > max(18, th * 0.9) or cw > th * 1.8 or ch > th * 1.8 or x < w * 0.45:
                continue
            score = -abs((tx - (x + cw)) - max(4, th * 0.15)) - abs(ch - th * 0.65) + area * 0.02
            if score > best_score:
                best_score = score
                best = (x, y, cw, ch)
        return best

    def _build_watermark_mask(self, roi_bgr: np.ndarray) -> Optional[np.ndarray]:
        h, w = roi_bgr.shape[:2]
        if h < 10 or w < 20:
            return None

        candidate_mask = self._extract_candidates(roi_bgr)
        comps = self._component_boxes_from_mask(candidate_mask)
        if not comps:
            return None

        text_box, _ = self._template_match_text(roi_bgr)
        if text_box is None:
            selected = []
            for x, y, cw, ch, area in comps:
                cx = x + cw / 2
                cy = y + ch / 2
                if cx < w * 0.60 or cy < h * 0.55 or ch > h * 0.7 or cw > w * 0.8:
                    continue
                selected.append((x, y, cw, ch, area))
            if not selected:
                return None

            mask = np.zeros((h, w), dtype=np.uint8)
            n, labels, stats, _ = cv2.connectedComponentsWithStats(candidate_mask, connectivity=8)
            for i in range(1, n):
                x, y, cw, ch, area = stats[i]
                for sx, sy, sw, sh, sa in selected:
                    if x == sx and y == sy and cw == sw and ch == sh and area == sa:
                        mask[labels == i] = 255
                        break

            if cv2.countNonZero(mask) < self.config.min_watermark_area:
                return None

            kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
            return cv2.dilate(mask, kernel, iterations=2)

        tx, ty, tw, th = text_box
        pad = self.config.watermark_padding
        rx0, ry0, rx1, ry1 = max(0, tx - pad), max(0, ty - pad), min(w, tx + tw + pad), min(h, ty + th + pad)

        selected_mask = np.zeros((h, w), dtype=np.uint8)
        n, labels, stats, _ = cv2.connectedComponentsWithStats(candidate_mask, connectivity=8)

        for i in range(1, n):
            x, y, cw, ch, area = stats[i]
            if area < self.config.min_component_area:
                continue
            overlaps = not (x + cw < rx0 or x > rx1 or y + ch < ry0 or y > ry1)
            near = (x <= rx1 + 14 and x + cw >= rx0 - 18 and y <= ry1 + 10 and y + ch >= ry0 - 10)
            if overlaps or near:
                selected_mask[labels == i] = 255

        icon_box = self._find_icon_like_component(comps, text_box, roi_bgr.shape)
        if icon_box is not None:
            ix, iy, iw, ih = icon_box
            for i in range(1, n):
                x, y, cw, ch, _ = stats[i]
                if x == ix and y == iy and cw == iw and ch == ih:
                    selected_mask[labels == i] = 255

        text_band = candidate_mask[max(0, ty - 3):min(h, ty + th + 3), max(0, tx - 4):min(w, tx + tw + 4)]
        if cv2.countNonZero(selected_mask) < self.config.min_watermark_area and cv2.countNonZero(text_band) > 40:
            selected_mask[max(0, ty - 3):min(h, ty + th + 3), max(0, tx - 4):min(w, tx + tw + 4)] = text_band

        if cv2.countNonZero(selected_mask) < self.config.min_watermark_area:
            return None

        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        selected_mask = cv2.morphologyEx(selected_mask, cv2.MORPH_CLOSE, kernel, iterations=1)
        return cv2.dilate(selected_mask, kernel, iterations=2)

    def _patch_reconstruct(self, img_bgr: np.ndarray, mask: np.ndarray) -> np.ndarray:
        h, w = mask.shape[:2]
        x0, y0, bw, bh = cv2.boundingRect(mask)
        pad = 4
        x0_p, y0_p = max(0, x0 - pad), max(0, y0 - pad)
        x1_p, y1_p = min(w, x0 + bw + pad), min(h, y0 + bh + pad)
        bw_p, bh_p = x1_p - x0_p, y1_p - y0_p

        dx = max(int(bw_p * 1.2), 24)
        dy = max(int(bh_p * 1.5), 24)
        offsets = [(-dx, 0), (dx, 0), (0, -dy), (0, dy), (-dx, -dy), (dx, -dy)]

        border = min(4, bh_p // 2, bw_p // 2)
        ring = np.zeros((bh_p, bw_p), dtype=bool)
        if border > 0:
            ring[:border, :] = ring[-border:, :] = True
            ring[:, :border] = ring[:, -border:] = True
        dest_ring = img_bgr[y0_p:y1_p, x0_p:x1_p][ring].astype(np.int16)

        best_patch = None
        best_diff = float('inf')
        for ddx, ddy in offsets:
            src_x = x0_p + ddx
            src_y = y0_p + ddy
            if src_x < 0 or src_y < 0 or src_x + bw_p > w or src_y + bh_p > h:
                continue
            src_mask = mask[src_y:src_y + bh_p, src_x:src_x + bw_p]
            if cv2.countNonZero(src_mask) != 0:
                continue

            candidate = img_bgr[src_y:src_y + bh_p, src_x:src_x + bw_p]
            diff = float(np.abs(candidate[ring].astype(np.int16) - dest_ring).mean()) if ring.any() else 0.0
            if diff < best_diff:
                best_diff = diff
                best_patch = candidate.copy()

        out = img_bgr.copy()
        if best_patch is not None:
            target_roi = out[y0_p:y1_p, x0_p:x1_p]
            mask_roi = mask[y0_p:y1_p, x0_p:x1_p]
            mask_float = cv2.GaussianBlur(mask_roi.astype(float) / 255.0, (3, 3), 0)
            for c in range(3):
                target_roi[:, :, c] = (target_roi[:, :, c] * (1 - mask_float) + best_patch[:, :, c] * mask_float).astype(np.uint8)
        else:
            out = cv2.inpaint(out, mask, self.config.inpaint_radius, cv2.INPAINT_TELEA)
        return out

    def _clean_roi_scaled(self, roi_bgr: np.ndarray) -> Optional[np.ndarray]:
        scale = self.config.pdf_dpi_scale
        h, w = roi_bgr.shape[:2]
        roi_hr = cv2.resize(roi_bgr, None, fx=scale, fy=scale, interpolation=cv2.INTER_LINEAR)
        mask = self._build_watermark_mask(roi_hr)
        if mask is None:
            return None

        cleaned_hr = self._patch_reconstruct(roi_hr, mask) if self.config.use_patch_heal else cv2.inpaint(roi_hr, mask, self.config.inpaint_radius, cv2.INPAINT_TELEA)
        cleaned = cv2.resize(cleaned_hr, (w, h), interpolation=cv2.INTER_LINEAR)
        mask_lr = cv2.resize(mask, (w, h), interpolation=cv2.INTER_NEAREST)

        out = roi_bgr.copy()
        out[mask_lr > 0] = cleaned[mask_lr > 0]
        return out

    def clean_image_bytes(self, img_bytes: bytes, ext: str = ".jpg") -> bytes:
        """Clean watermark from image bytes in memory."""
        arr = np.frombuffer(img_bytes, dtype=np.uint8)
        img = cv2.imdecode(arr, cv2.IMREAD_UNCHANGED)
        if img is None:
            return img_bytes

        h, w = img.shape[:2]
        has_alpha = len(img.shape) == 3 and img.shape[2] == 4

        if has_alpha:
            channels = cv2.split(img)
            img_bgr = cv2.merge(channels[:3])
            alpha = channels[3]
        else:
            img_bgr = img.copy()
            alpha = None

        mx, my = self.config.search_margin_x, self.config.search_margin_y
        y0, x0 = max(0, h - my), max(0, w - mx)
        roi = img_bgr[y0:h, x0:w].copy()

        cleaned_roi = self._clean_roi_scaled(roi)
        if cleaned_roi is None:
            # Watermark not detected, return original
            return img_bytes

        img_bgr[y0:h, x0:w] = cleaned_roi
        img_final = cv2.merge([*cv2.split(img_bgr), alpha]) if has_alpha else img_bgr

        norm_ext = ext.lower()
        if norm_ext in ('.jpg', '.jpeg') and not has_alpha:
            ok, encoded = cv2.imencode('.jpg', img_final, [int(cv2.IMWRITE_JPEG_QUALITY), 95])
        elif norm_ext == '.webp':
            ok, encoded = cv2.imencode('.webp', img_final, [int(cv2.IMWRITE_WEBP_QUALITY), 95])
        else:
            ok, encoded = cv2.imencode('.png', img_final)

        return encoded.tobytes() if ok else img_bytes

    def clean_pdf_bytes(self, pdf_bytes: bytes) -> bytes:
        """Remove watermark from PDF bytes via text redaction and raster cleaning."""
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        for page in doc:
            instances = page.search_for(self.WATERMARK_TEXT)
            for rect in instances:
                pad = self.config.watermark_padding
                r = fitz.Rect(max(0, rect.x0 - pad), max(0, rect.y0 - pad), min(page.rect.width, rect.x1 + pad), min(page.rect.height, rect.y1 + pad))
                page.add_redact_annot(r, fill=None)
                page.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE, text=fitz.PDF_REDACT_TEXT_REMOVE)
        out_stream = doc.tobytes(garbage=3, deflate=True)
        doc.close()
        return out_stream

    def clean_pptx_bytes(self, pptx_bytes: bytes) -> bytes:
        """Remove watermark from PPTX archive media in memory/tempdir."""
        with tempfile.TemporaryDirectory() as tmpdir:
            in_pptx = os.path.join(tmpdir, "input.pptx")
            with open(in_pptx, "wb") as f:
                f.write(pptx_bytes)

            extract_dir = os.path.join(tmpdir, "extracted")
            with zipfile.ZipFile(in_pptx, 'r') as zin:
                zin.extractall(extract_dir)

            media_dir = os.path.join(extract_dir, 'ppt', 'media')
            if os.path.isdir(media_dir):
                for img_name in os.listdir(media_dir):
                    if img_name.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')):
                        img_path = os.path.join(media_dir, img_name)
                        with open(img_path, 'rb') as f:
                            raw = f.read()
                        ext = os.path.splitext(img_name)[1]
                        cleaned = self.clean_image_bytes(raw, ext)
                        with open(img_path, 'wb') as f:
                            f.write(cleaned)

            out_pptx = os.path.join(tmpdir, "output.pptx")
            with zipfile.ZipFile(out_pptx, 'w', zipfile.ZIP_DEFLATED) as zout:
                for root, _, files in os.walk(extract_dir):
                    for fname in files:
                        full_path = os.path.join(root, fname)
                        arcname = os.path.relpath(full_path, extract_dir)
                        zout.write(full_path, arcname)

            with open(out_pptx, "rb") as f:
                return f.read()

watermark_remover = WatermarkRemoverEngine()
