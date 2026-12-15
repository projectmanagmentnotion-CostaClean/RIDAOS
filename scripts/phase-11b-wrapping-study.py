"""Create a local colour study on the existing generic pilot. No generation or network."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

root = Path(__file__).resolve().parents[1]
folder = root / 'public/assets/editorial/pilot-concepts'
with Image.open(folder / 'wrapping-concept-r01.webp') as original:
    if original.size != (1600, 900):
        raise ValueError('The mask requires the original 1600 × 900 composition')
    image = original.convert('RGB')

# Panel boundaries in the pilot image. Windows, lights and wheels remain untouched.
panels = [
    [(326, 530), (440, 470), (638, 435), (795, 446), (758, 480), (660, 504), (510, 539), (361, 555)],
    [(775, 478), (822, 451), (965, 436), (986, 450), (985, 632), (925, 649), (914, 545), (888, 505), (840, 497), (799, 511)],
    [(995, 456), (1060, 446), (1165, 433), (1210, 442), (1284, 462), (1301, 494), (1279, 488), (1247, 498), (1217, 532), (1205, 584), (1170, 600), (997, 635)],
]
mask = Image.new('L', image.size)
draw = ImageDraw.Draw(mask)
for panel in panels:
    draw.polygon(panel, fill=210)
mask = mask.filter(ImageFilter.GaussianBlur(1.2))
colour = ImageOps.colorize(ImageOps.grayscale(image), '#071c26', '#9ce7de', mid='#218779')
Image.composite(colour, image, mask).save(folder / 'wrapping-colour-study-r01.webp', 'WEBP', quality=86, method=6)
