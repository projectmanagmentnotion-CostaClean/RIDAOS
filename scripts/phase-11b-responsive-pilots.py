"""Build responsive WebP variants from the existing generic pilot WebPs."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parents[1]
folder = root / 'public/assets/editorial/pilot-concepts'
names = ('dti', 'signage', 'stickers', 'textile', 'van-compact', 'van-large', 'van-master', 'wrapping', 'wrapping-colour-study')
for name in names:
    source = folder / f'{name}-concept-r01.webp' if name != 'wrapping-colour-study' else folder / 'wrapping-colour-study-r01.webp'
    with Image.open(source) as image:
        image.load()
        for width in (480, 768):
            height = round(image.height * width / image.width)
            output = source.with_name(f'{source.stem}-{width}.webp')
            image.resize((width, height), Image.Resampling.LANCZOS).save(output, 'WEBP', quality=82, method=6, exif=b'')
print(f'RESPONSIVE_VARIANTS={len(names)*2}')
