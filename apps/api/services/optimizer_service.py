import io
import logging
from typing import Tuple
from PIL import Image

logger = logging.getLogger(__name__)

class ImageOptimizer:
    @staticmethod
    def optimize(
        image_bytes: bytes,
        max_width: int = 1080,
        max_height: int = 1350,
        quality: int = 92
    ) -> Tuple[bytes, int, int]:
        """
        Resize image within Instagram standard bounds and compress to high-quality JPEG.
        Returns: (optimized_bytes, width, height)
        """
        with Image.open(io.BytesIO(image_bytes)) as im:
            # Convert RGBA/LA/Palette/CMYK/etc. safely to RGB for JPEG output
            if im.mode in ("RGBA", "LA", "PA") or (im.mode == "P" and "transparency" in im.info):
                rgba = im.convert("RGBA")
                bg = Image.new("RGB", rgba.size, (255, 255, 255))
                bg.paste(rgba, mask=rgba.split()[3])
                im = bg
            elif im.mode != "RGB":
                im = im.convert("RGB")

            orig_w, orig_h = im.size

            # Resize if exceeding max dimensions while preserving aspect ratio
            if orig_w > max_width or orig_h > max_height:
                im.thumbnail((max_width, max_height), Image.Resampling.LANCZOS)

            final_w, final_h = im.size

            out = io.BytesIO()
            im.save(out, format="JPEG", quality=quality, optimize=True)
            optimized_bytes = out.getvalue()

            logger.info(f"Image optimized from {orig_w}x{orig_h} ({len(image_bytes)} bytes) -> {final_w}x{final_h} ({len(optimized_bytes)} bytes)")
            return optimized_bytes, final_w, final_h

image_optimizer = ImageOptimizer()
