"""Local-only review and non-generative derivatives. No network calls."""
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageChops

root = Path(__file__).resolve().parents[1]
source = root / 'phase11b-automotive.local'
files = sorted(source.glob('*.png'))
sheet = Image.new('RGB', (1200, ((len(files) + 1) // 2) * 255), '#24292c')
draw = ImageDraw.Draw(sheet)
for index, file in enumerate(files):
    with Image.open(file) as original:
        thumb = ImageOps.contain(original.convert('RGBA'), (580, 225))
        x, y = (index % 2) * 600, (index // 2) * 255
        sheet.paste(thumb, (x, y), thumb)
        alpha = original.getchannel('A').getextrema() if 'A' in original.getbands() else None
        draw.text((x + 5, y + 230), f'{file.stem} {original.size} {original.mode} alpha {alpha}', fill='white')
sheet.save(source / 'contact.jpg', quality=85)

refs = root / 'phase11b-references.local'
groups = [
    ('Fourclima', 'BhAQet8oQR', ['SyQ3Hj6Ub8', 'fHVrpmuCDY']),
    ('Klimakvi', '4R1YJ7q9Aa', ['jUa4CDOLD0', 'KLI7vlmkqp']),
    ('Siangas', 'EbDjvc2uuO', ['jUa4CUvLD0', 'Lwf9E61swO']),
    ('Tecnifrio', '9ZrWVB4NYZ', ['Xm2vD8QBfo', 'mEWQBPChJQ']),
    ('Reparacions', 'BhAQbKeoQR', ['VXNoWh8MMU', 'kstgHCx16B']),
    ('Fills Rocha', 'dtZEHQQXSL', ['mEWQBzrhJQ', 'SyQ4LWzUb8']),
    ('Granados', 'lJE6x5Hgv9', ['s7CNE12l8e', 'p83fZkCehw']),
    ('Tres Llunes', 'gOuiLPvSXO', ['5j8wtowKxe']),
    ('Manel', 'eIRCMCgdqL', ['5j8wh4IKxe', 'kstJvzu16B']),
    ('Fast Gas', 'u5pLaXaQLD', ['9ZrWLLUNYZ']),
    ('TecniLlaves', 'kstJqKR16B', ['N2xclaE6D9', 'Td9miCZVNR']),
    ('Satinox', 'jUa4kvPLD0', ['Lwf9um7swO', 'rghyfUkxtc']),
]
comparison = Image.new('RGB', (1350, 12 * 235), '#24292c')
draw = ImageDraw.Draw(comparison)
for row, (name, output, references) in enumerate(groups):
    for col, file in enumerate([source / f'{output}.png', *[refs / f'{ref}.png' for ref in references]]):
        with Image.open(file) as image:
            thumb = ImageOps.contain(image.convert('RGBA'), (440, 205))
            x, y = col * 450, row * 235
            comparison.paste(thumb, (x, y), thumb)
            draw.text((x + 4, y + 207), f'{name} / {"output" if col == 0 else "reference " + str(col)}', fill='white')
comparison.save(source / 'comparison.jpg', quality=88)

grid = Image.new('RGB', (1536, 6 * 460), '#25292b')
draw = ImageDraw.Draw(grid)
for index, (_, output, _) in enumerate(groups):
    with Image.open(source / f'{output}.png') as image:
        thumb = image.convert('RGBA').resize((768, 432))
        x, y = index % 2 * 768, index // 2 * 460
        grid.paste(thumb, (x, y), thumb)
        for xx in range(0, 768, 64):
            draw.line((x + xx, y, x + xx, y + 432), fill='#777777')
            draw.text((x + xx + 2, y + 2), str(xx), fill='yellow')
        for yy in range(0, 432, 54):
            draw.line((x, y + yy, x + 768, y + yy), fill='#777777')
            draw.text((x + 2, y + yy + 2), str(yy), fill='yellow')
        draw.text((x + 5, y + 435), output, fill='white')
grid.save(source / 'grid.jpg', quality=90)

# Coordinates are measured on the 768 × 432 review grid. Cover complete contact
# blocks, URLs and QR codes with opaque local masks; never alter the source PNG.
masks = {
    'BhAQet8oQR': [(145, 130, 405, 170), (445, 185, 615, 270)],
    '4R1YJ7q9Aa': [],
    'EbDjvc2uuO': [(435, 185, 610, 265)],
    '9ZrWVB4NYZ': [],
    'BhAQbKeoQR': [(390, 195, 570, 300)],
    'dtZEHQQXSL': [],
    'lJE6x5Hgv9': [(365, 185, 560, 270), (285, 205, 340, 255)],
    'gOuiLPvSXO': [(211, 305, 565, 343), (292, 245, 389, 306)],
    'eIRCMCgdqL': [(5, 192, 210, 258)],
    'u5pLaXaQLD': [(420, 257, 625, 325)],
    'kstJqKR16B': [(34, 96, 207, 204), (184, 280, 565, 348), (290, 205, 345, 260)],
    'jUa4kvPLD0': [(385, 180, 580, 265)],
}
target = root / 'review-assets/automotive'
target.mkdir(parents=True, exist_ok=True)

def redact_region(image, box):
    """Fully obscure marked pixels for review without reconstructing artwork."""
    left, top, right, bottom = (int(value * 2) for value in box)
    fill = Image.new('RGBA', image.size)
    ImageDraw.Draw(fill).rectangle((left, top, right-1, bottom-1), fill=(36, 41, 44, 255))
    return fill

import json
records = []
for index, (name, output, _) in enumerate(groups, 1):
    with Image.open(source / f'{output}.png') as original:
        image = original.convert('RGBA')
        image = image.resize((1536, 864), Image.Resampling.LANCZOS)
        for box in masks[output]:
            overlay = redact_region(image, box)
            overlay.putalpha(ImageChops.multiply(overlay.getchannel('A'), image.getchannel('A')))
            image = Image.alpha_composite(image, overlay)
        # Preserve the full canvas and aspect ratio. Add equal visual breathing room.
        canvas = Image.new('RGBA', (1600, 900))
        image = ImageOps.contain(image, (1450, 820), Image.Resampling.LANCZOS)
        canvas.alpha_composite(image, ((1600-image.width)//2, (900-image.height)//2))
        # Align the visible silhouette on a common stage with uniform scaling.
        # Retain a margin around the alpha boundary and never stretch the vehicle.
        alpha = canvas.getchannel('A')
        bounds = alpha.point(lambda value: 255 if value > 64 else 0).getbbox()
        if not bounds:
            raise ValueError(f'Empty vehicle silhouette: {output}')
        left, top, right, bottom = bounds
        crop = (max(0, left-24), max(0, top-24), min(1600, right+24), min(900, bottom+24))
        silhouette = canvas.crop(crop)
        scale = min(1360 / (right-left), 660 / (bottom-top))
        size = (round(silhouette.width * scale), round(silhouette.height * scale))
        silhouette = silhouette.resize(size, Image.Resampling.LANCZOS)
        canvas = Image.new('RGBA', (1600, 900))
        x = round(800 - ((left+right)/2 - crop[0]) * scale)
        y = round(810 - (bottom-crop[1]) * scale)
        canvas.alpha_composite(silhouette, (x, y))
        stem = f'vehicle-{index:02d}'
        for label, width in [('desktop', 1600), ('mobile', 960), ('thumb', 480)]:
            resized = canvas.resize((width, round(width * 9 / 16)), Image.Resampling.LANCZOS)
            resized.save(target / f'{stem}-{label}.webp', 'WEBP', quality=84, method=4)
        records.append({'id': stem, 'title': name, 'source': output, 'privacy': 'CORRECTION_REVIEW_REQUIRED' if masks[output] else 'NO_CONTACT_VISIBLE_REVIEW_REQUIRED', 'rights': 'OWNER_CONFIRMED', 'privacyRegions': len(masks[output])})
    for ref_index, ref in enumerate(groups[index - 1][2], 1):
        # Reference previews remain local and may contain private contact details.
        with Image.open(refs / f'{ref}.png') as reference:
            preview = ImageOps.contain(reference.convert('RGBA'), (1200, 675), Image.Resampling.LANCZOS)
            preview.save(target / f'{stem}-reference-{ref_index}.webp', 'WEBP', quality=82, method=4)
(source / 'review-records.json').write_text(json.dumps(records, ensure_ascii=False, indent=2), encoding='utf-8')
