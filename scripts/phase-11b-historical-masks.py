"""Prepare local-only historical review derivatives. Originals are never modified."""
from hashlib import sha256
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageOps

root = Path(__file__).resolve().parents[1]
inventory = json.loads((root / 'docs/ridaos-cinematic-commerce/phase-11b-automotive-evidence.json').read_text(encoding='utf-8'))
source_dir = Path.home() / 'Pictures/Screenshots/Furgonetas/Finales definitivos'
sources = {sha256(p.read_bytes()).hexdigest(): p for p in source_dir.glob('*') if p.is_file()}
target = root / 'review-assets/historical'
target.mkdir(parents=True, exist_ok=True)

# Coordinates on a 768 × 432 inspection grid. Isolate the vehicle from the
# street and cover windows, contact blocks, plates and QR codes conservatively.
settings = {
    7: ([(8,260),(54,120),(175,32),(290,8),(685,18),(728,70),(726,335),(680,405),(560,412),(515,361),(235,361),(205,412),(92,412),(70,350)],
        [(115,28,330,160),(142,192,270,240),(335,154,425,232)]),
    8: ([(45,150),(70,62),(145,36),(630,30),(677,61),(698,160),(697,340),(670,390),(95,390),(50,345)],
        [(113,300,340,350),(402,312,650,365),(428,242,620,286),(90,236,355,281)]),
    11: ([(18,265),(66,119),(150,44),(278,17),(688,7),(727,48),(751,328),(718,390),(630,405),(547,399),(505,358),(220,359),(186,410),(83,411),(44,360)],
         [(104,32,325,195),(304,150,428,312)]),
    12: ([(28,112),(63,39),(152,17),(641,13),(702,37),(736,127),(741,340),(710,394),(61,396),(26,340)],
         [(90,265,388,333)]),
    33: ([(8,285),(37,74),(88,14),(269,5),(414,18),(595,91),(707,166),(758,227),(758,328),(705,408),(567,410),(534,351),(202,352),(173,410),(68,411),(25,354)],
         [(236,15,587,178),(406,177,554,285),(70,180,255,262)]),
    34: ([(35,150),(60,46),(112,10),(650,8),(700,47),(731,155),(734,343),(706,404),(63,404),(34,343)],
         [(137,190,325,258),(160,260,404,309)]),
}
records = []
for index, (outline, masks) in settings.items():
    entry = next(v for v in inventory['historical_references'] if v['source_index'] == index)
    source = sources.get(entry['sha256'])
    if source is None:
        raise FileNotFoundError(f'Historical source {index} not found by digest')
    with Image.open(source) as original:
        image = original.convert('RGB')
        # Work at native proportions. The grid was stretched solely for inspection.
        sx, sy = image.width / 768, image.height / 432
        scale = lambda points: [(round(x*sx), round(y*sy)) for x,y in points]
        matte = Image.new('L', image.size)
        ImageDraw.Draw(matte).polygon(scale(outline), fill=255)
        result = Image.new('RGB', image.size, '#202428')
        result.paste(image, mask=matte)
        draw = ImageDraw.Draw(result)
        for x1,y1,x2,y2 in masks:
            draw.rectangle((round(x1*sx),round(y1*sy),round(x2*sx),round(y2*sy)), fill='#202428')
        result.thumbnail((1440, 900), Image.Resampling.LANCZOS)
        pair = (index + 1) // 2
        view = 'lateral' if index % 2 else 'trasera'
        output = target / f'pair-{pair:02d}-{view}.webp'
        result.save(output, 'WEBP', quality=84, method=6, exif=b'')
        records.append({'source_index': index, 'source_sha256': entry['sha256'],
                        'derivative': output.name, 'sha256': sha256(output.read_bytes()).hexdigest(),
                        'dimensions': list(result.size), 'privacy': 'MASKED_REVIEW_REQUIRED',
                        'rights': 'RIGHTS_PENDING'})
(target / 'review-records.json').write_text(json.dumps(records, indent=2) + '\n', encoding='utf-8')
sheet = Image.new('RGB', (1200, 1080), '#202428')
draw = ImageDraw.Draw(sheet)
for n, record in enumerate(records):
    with Image.open(target / record['derivative']) as image:
        thumb = ImageOps.contain(image, (590, 330))
        x, y = n % 2 * 600, n // 2 * 360
        sheet.paste(thumb, (x, y))
        draw.text((x+5, y+334), record['derivative'] + ' | revision privada', fill='white')
sheet.save(target / 'contact-sheet.jpg', quality=88)
print(f'LOCAL_MASKED_DERIVATIVES={len(records)}; RIGHTS_PENDING')
