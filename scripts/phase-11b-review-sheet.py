"""Export an internal contact sheet of masked candidates and local decisions."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
import argparse
import json

parser = argparse.ArgumentParser()
parser.add_argument('--decisions', type=Path, help='JSON exported from the local showroom')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
folder = root / 'review-assets/automotive'
entries = {}
if args.decisions:
    data = json.loads(args.decisions.read_text(encoding='utf-8'))
    if data.get('version') != 1 or data.get('scope') != 'local-visual-review':
        raise ValueError('Unsupported review export')
    entries = data.get('entries', {})

sheet = Image.new('RGB', (1200, 6 * 375), '#24292c')
draw = ImageDraw.Draw(sheet)
for index in range(1, 13):
    key = f'vehicle-{index:02d}'
    x, y = ((index - 1) % 2) * 600, ((index - 1) // 2) * 375
    with Image.open(folder / f'{key}-desktop.webp') as image:
        image = ImageOps.contain(image.convert('RGBA'), (580, 325))
        sheet.paste(image, (x + 10, y + 5), image)
    decision = entries.get(key, {}).get('visual', 'pending')
    if decision not in ('pending', 'accept', 'revise', 'reject'):
        decision = 'pending'
    draw.text((x + 12, y + 335), f'{key} | visual: {decision} | rights: pending', fill='white')
output = folder / 'visual-review-sheet.jpg'
sheet.save(output, quality=88)
print(f'REVIEW_SHEET={output}')
