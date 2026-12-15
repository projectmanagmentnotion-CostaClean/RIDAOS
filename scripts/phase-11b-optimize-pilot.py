"""Optimize authorized pilot downloads stored in the ignored local source directory."""
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
source = root / 'phase11b-pilot.local'
target = root / 'public/assets/editorial/pilot-concepts'
target.mkdir(parents=True, exist_ok=True)
names = ('dti', 'signage', 'stickers', 'textile', 'van-compact', 'van-large', 'van-master', 'wrapping')
for name in names:
    with Image.open(source / f'{name}.jpg') as image:
        image = ImageOps.exif_transpose(image).convert('RGB')
        if image.size != (1600, 900):
            image = ImageOps.fit(image, (1600, 900), method=Image.Resampling.LANCZOS)
        image.save(target / f'{name}-concept-r01.webp', 'WEBP', quality=82, method=6)
