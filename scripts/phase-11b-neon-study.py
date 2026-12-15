"""Create aligned conceptual day/night views from the existing local neon image."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageChops

root = Path(__file__).resolve().parents[1]
folder = root / 'public/assets/editorial/neons'
with Image.open(folder / 'neon-light-form-concept-r01.jpg') as original:
    night = original.convert('RGB')
    # Reduce the cyan emission while retaining the tube and wall texture.
    r, g, b = night.split()
    cyan = ImageChops.subtract(ImageChops.lighter(g, b), r).point(lambda v: min(255, v * 3))
    neutral = ImageEnhance.Brightness(ImageEnhance.Color(night).enhance(.12)).enhance(1.38)
    unlit_tube = ImageEnhance.Brightness(ImageEnhance.Color(night).enhance(.05)).enhance(.72)
    day = Image.composite(unlit_tube, neutral, cyan)
    for label, image in [('day', day), ('night', night)]:
        for width in (768, 1600):
            height = round(image.height * width / image.width)
            image.resize((width, height), Image.Resampling.LANCZOS).save(
                folder / f'neon-study-{label}-r01-{width}.webp', 'WEBP', quality=82, method=6, exif=b'')
print('NEON_STUDY_VARIANTS=4')
