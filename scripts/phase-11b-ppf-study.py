"""Optimize the existing conceptual PPF image without altering its framing."""
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
folder = root / 'public/assets/editorial/ppf'
with Image.open(folder / 'ppf-panel-concept-r01.jpg') as source:
    image = ImageOps.exif_transpose(source).convert('RGB')
    for width in (480, 768, 1600):
        height = round(image.height * width / image.width)
        image.resize((width, height), Image.Resampling.LANCZOS).save(
            folder / f'ppf-panel-concept-r01-{width}.webp', 'WEBP', quality=82, method=6, exif=b'')
print('PPF_VARIANTS=3')
