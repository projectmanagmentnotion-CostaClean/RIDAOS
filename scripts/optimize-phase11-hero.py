"""Build responsive WebP derivatives from the retained conceptual hero source."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
directory = root / "public/assets/editorial/home"
source = directory / "home-hero-industrial-concept-r01.jpg"

with Image.open(source) as image:
    image = image.convert("RGB")
    for width in (640, 1024, 1672):
        size = (width, round(image.height * width / image.width))
        resized = image.resize(size, Image.Resampling.LANCZOS)
        resized.save(directory / f"home-hero-industrial-concept-r01-{width}.webp",
                     "WEBP", quality=86, method=6)
    # Keep the machinery on the right in a portrait crop for narrow screens.
    crop_width = round(image.height * 4 / 5)
    left = image.width - crop_width
    portrait = image.crop((left, 0, image.width, image.height))
    for width in (480, crop_width):
        resized = portrait.resize((width, round(width * 5 / 4)), Image.Resampling.LANCZOS)
        resized.save(directory / f"home-hero-industrial-concept-r01-portrait-{width}.webp",
                     "WEBP", quality=86, method=6)
