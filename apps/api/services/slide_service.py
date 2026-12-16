import os
import io
import re
import tempfile
import zipfile
import logging
from typing import List, Tuple, Optional
try:
    import pymupdf as fitz  # PyMuPDF
except ImportError:  # pragma: no cover
    import fitz  # type: ignore
from PIL import Image
from pptx import Presentation
from pptx.enum.shapes import MSO_SHAPE_TYPE

logger = logging.getLogger(__name__)

_NATURAL_SORT_RE = re.compile(r"(\d+)")
_VALID_IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".webp")
_BLIP_NS = "{http://schemas.openxmlformats.org/drawingml/2006/main}blip"
_REL_EMBED_ATTR = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed"


def _natural_sort_key(name: str):
    return [int(part) if part.isdigit() else part.lower() for part in _NATURAL_SORT_RE.split(name)]


def _image_bytes_to_jpeg(raw_bytes: bytes) -> Optional[Tuple[bytes, int, int]]:
    """Decode raw image bytes and re-encode as RGB JPEG, returning (bytes, width, height)."""
    try:
        with Image.open(io.BytesIO(raw_bytes)) as im:
            w, h = im.size
            if im.mode in ("RGBA", "LA", "PA") or (im.mode == "P" and "transparency" in im.info):
                rgba = im.convert("RGBA")
                bg = Image.new("RGB", rgba.size, (255, 255, 255))
                bg.paste(rgba, mask=rgba.split()[3])
                rgb = bg
            elif im.mode != "RGB":
                rgb = im.convert("RGB")
            else:
                rgb = im
            buf = io.BytesIO()
            rgb.save(buf, format="JPEG", quality=95)
            return buf.getvalue(), w, h
    except Exception as e:
        logger.debug(f"Skipping non-decodable embedded media: {e}")
        return None


def _iter_slide_picture_blobs(shapes) -> List[bytes]:
    """Recursively collect picture blobs from shapes (including grouped shapes)."""
    blobs: List[bytes] = []
    for shape in shapes:
        if shape.shape_type == MSO_SHAPE_TYPE.PICTURE:
            try:
                blobs.append(shape.image.blob)
            except Exception:
                pass
        elif shape.shape_type == MSO_SHAPE_TYPE.GROUP:
            blobs.extend(_iter_slide_picture_blobs(shape.shapes))
    return blobs


class SlideService:
    @staticmethod
    def pdf_to_slides(pdf_bytes: bytes, dpi: int = 150) -> List[Tuple[bytes, int, int]]:
        """
        Converts PDF bytes directly to a list of (image_bytes, width, height)
        using PyMuPDF in memory without external binaries like LibreOffice.
        """
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        slides = []
        for page in doc:
            pix = page.get_pixmap(dpi=dpi)
            img_bytes = pix.tobytes("jpeg")
            slides.append((img_bytes, pix.width, pix.height))
        doc.close()
        logger.info(f"Generated {len(slides)} slide images from PDF")
        return slides

    @staticmethod
    def pptx_to_slides(pptx_bytes: bytes) -> List[Tuple[bytes, int, int]]:
        """
        Extracts slide images in presentation slide order from a PPTX archive.
        NotebookLM presentations store full-fidelity slide graphics per slide inside ppt/media/.
        Falls back to naturally sorted ppt/media/ only if slide-level inspection finds no images.
        """
        slides: List[Tuple[bytes, int, int]] = []
        prs = Presentation(io.BytesIO(pptx_bytes))

        for slide_idx, slide in enumerate(prs.slides, start=1):
            candidate_blobs = _iter_slide_picture_blobs(slide.shapes)

            # Also inspect slide XML blip fills (e.g., full-slide background images)
            seen_rids = set()
            for blip in slide._element.iter(_BLIP_NS):
                rid = blip.get(_REL_EMBED_ATTR)
                if not rid or rid in seen_rids:
                    continue
                seen_rids.add(rid)
                try:
                    part = slide.part.related_part(rid)
                    if getattr(part, "content_type", "").startswith("image/"):
                        candidate_blobs.append(part.blob)
                except Exception:
                    continue

            best_slide: Optional[Tuple[bytes, int, int]] = None
            best_area = -1
            seen_hashes = set()
            for blob in candidate_blobs:
                blob_key = hash(blob)
                if blob_key in seen_hashes:
                    continue
                seen_hashes.add(blob_key)
                decoded = _image_bytes_to_jpeg(blob)
                if not decoded:
                    continue
                _, w, h = decoded
                area = w * h
                if area > best_area:
                    best_area = area
                    best_slide = decoded

            if best_slide is not None:
                slides.append(best_slide)
            else:
                logger.debug(f"No embedded raster image found on PPTX slide {slide_idx}")

        if slides:
            logger.info(f"Extracted {len(slides)} slide images from PPTX in presentation order")
            return slides

        # Fallback: natural-sorted ppt/media/ scan
        with tempfile.TemporaryDirectory() as tmpdir:
            in_pptx = os.path.join(tmpdir, "presentation.pptx")
            with open(in_pptx, "wb") as f:
                f.write(pptx_bytes)

            with zipfile.ZipFile(in_pptx, "r") as zin:
                zin.extractall(tmpdir)

            media_dir = os.path.join(tmpdir, "ppt", "media")
            if os.path.isdir(media_dir):
                images = sorted(
                    [f for f in os.listdir(media_dir) if f.lower().endswith(_VALID_IMAGE_EXTS)],
                    key=_natural_sort_key,
                )
                for img_name in images:
                    img_path = os.path.join(media_dir, img_name)
                    with open(img_path, "rb") as f:
                        decoded = _image_bytes_to_jpeg(f.read())
                    if decoded:
                        slides.append(decoded)

        logger.info(f"Extracted {len(slides)} slide images from PPTX via media fallback")
        return slides

slide_service = SlideService()
