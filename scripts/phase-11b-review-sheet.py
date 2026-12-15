"""Export an internal contact sheet of masked candidates and local decisions."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
import argparse
import json
from hashlib import sha256

parser = argparse.ArgumentParser()
parser.add_argument('--decisions', type=Path, help='JSON exported from the local showroom')
parser.add_argument('--compare', action='store_true', help='Include local original and aligned review side by side')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
folder = root / 'review-assets/automotive'
entries = {}
inventory = json.loads((root / 'docs/ridaos-cinematic-commerce/phase-11b-automotive-evidence.json').read_text(encoding='utf-8'))
designs = {item['id']: item['design'] for item in inventory['recovered']}
if args.decisions:
    data = json.loads(args.decisions.read_text(encoding='utf-8'))
    local = data.get('version') == 1 and data.get('scope') == 'local-visual-review'
    preview = data.get('version') == 2 and data.get('scope') == 'protected-preview-privacy-review'
    revision = sha256(json.dumps([[item['id'], item['variants']['desktop']['sha256'], item['variants']['mobile']['sha256']]
                                  for item in inventory['recovered']], separators=(',', ':')).encode()).hexdigest()
    if not local and not (preview and data.get('revision') == revision):
        raise ValueError('Unsupported review export')
    entries = data.get('entries', {})

if args.compare:
    sheet = Image.new('RGB', (1200, 12 * 365), '#24292c')
else:
    sheet = Image.new('RGB', (1200, 6 * 375), '#24292c')
draw = ImageDraw.Draw(sheet)
for index in range(1, 13):
    key = f'vehicle-{index:02d}'
    if args.compare:
        item = next(item for item in inventory['recovered'] if item['id'] == key)
        original = root / 'phase11b-automotive.local' / f"{item['source']}.png"
        with Image.open(original) as source, Image.open(folder / f'{key}-desktop.webp') as aligned:
            for col, image in enumerate((source, aligned)):
                thumb = ImageOps.contain(image.convert('RGBA'), (570, 310))
                sheet.paste(thumb, (col * 600 + 15, (index-1) * 365 + 5), thumb)
        decision = entries.get(key, {}).get('visual', 'pending')
        if decision not in ('pending', 'accept', 'revise', 'reject'):
            decision = 'pending'
        y = (index-1) * 365 + 320
        draw.text((15, y), f"{key} | {designs.get(key, key)} | Original privado", fill='white')
        draw.text((615, y), f"Vista alineada | Visual: {decision} | {item['rights']}", fill='white')
        continue
    x, y = ((index - 1) % 2) * 600, ((index - 1) // 2) * 375
    with Image.open(folder / f'{key}-desktop.webp') as image:
        image = ImageOps.contain(image.convert('RGBA'), (580, 325))
        sheet.paste(image, (x + 10, y + 5), image)
    decision = entries.get(key, {}).get('visual', 'pending')
    if decision not in ('pending', 'accept', 'revise', 'reject'):
        decision = 'pending'
    title = designs.get(key, key)
    draw.text((x + 12, y + 330), f'{key} | {title}', fill='white')
    rights = next(item['rights'] for item in inventory['recovered'] if item['id'] == key)
    draw.text((x + 12, y + 348), f'Visual: {decision} | {rights} | Concepto privado', fill='#d2d7d9')
output = folder / ('original-vs-aligned-private.jpg' if args.compare else 'visual-review-sheet.jpg')
sheet.save(output, quality=88)
print(f'REVIEW_SHEET={output}')
