"""Optimize verified originals without redaction, generation or artwork edits."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
inventory = json.loads((root / 'docs/ridaos-cinematic-commerce/phase-11b-automotive-evidence.json').read_text(encoding='utf-8'))
target = root / 'review-assets/originals'
target.mkdir(parents=True, exist_ok=True)

# Visible contact categories, explicitly covered by the owner's private Preview authorization.
contacts = {
    'vehicle-01': 'web, teléfono, redes y dirección',
    'vehicle-03': 'teléfono y redes',
    'vehicle-05': 'teléfono y QR',
    'vehicle-07': 'teléfono y correo',
    'vehicle-08': 'web y QR',
    'vehicle-09': 'teléfono',
    'vehicle-10': 'teléfono',
    'vehicle-11': 'teléfonos, correo y web',
    'vehicle-12': 'teléfonos',
}
names = {'vehicle-05': 'Reparacions i Serveis', 'vehicle-06': 'Fills Rocha López', 'vehicle-09': 'Instal·lacions Manel'}
records = []
for item in inventory['recovered']:
    source = root / 'phase11b-automotive.local' / (item['source'] + '.png')
    digest = sha256(source.read_bytes()).hexdigest()
    if digest != item['original']['sha256']:
        raise ValueError(f"Original hash mismatch: {item['id']}")
    variants = {}
    with Image.open(source) as image:
        if image.size != (3840, 2160) or image.mode != 'RGBA':
            raise ValueError(f"Unexpected source: {item['id']}")
        # Crop only fully transparent margins. Uniform scaling retains the
        # complete silhouette, lettering and alpha, including faint edges.
        bounds = image.getchannel('A').getbbox()
        if not bounds:
            raise ValueError(f"Empty image: {item['id']}")
        cutout = image.crop(bounds)
        for label, width in [('desktop', 1600), ('mobile', 960), ('thumb', 480)]:
            height = round(width * 9 / 16)
            scale = min(width * .86 / cutout.width, height * .76 / cutout.height)
            size = (max(1, round(cutout.width * scale)), max(1, round(cutout.height * scale)))
            scaled = cutout.resize(size, Image.Resampling.LANCZOS)
            canvas = Image.new('RGBA', (width, height))
            canvas.paste(scaled, ((width-size[0])//2, round(height*.90)-size[1]))
            path = target / f"{item['id']}-{label}.webp"
            canvas.save(path, 'WEBP', lossless=True, quality=80, method=4, exact=True)
            variants[label] = {'sha256': sha256(path.read_bytes()).hexdigest(), 'bytes': path.stat().st_size, 'dimensions': [width, height]}
    records.append({'id': item['id'], 'design': names.get(item['id'], item['design']), 'sourceSha256': digest,
                    'rights': 'OWNER_CONFIRMED_PRIVATE_PREVIEW',
                    'contactReview': contacts.get(item['id'], 'no se observan datos de contacto'),
                    'previewEligible': True, 'contactAuthorization': 'OWNER_CONFIRMED_PRIVATE_PREVIEW', 'variants': variants})
report = {'scope': 'Originales sin máscaras. El propietario autorizó los doce diseños y sus datos comerciales visibles exclusivamente para Preview privada.', 'assets': records}
(root / 'docs/ridaos-cinematic-commerce/phase-11b-originals-evidence.json').write_text(
    json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
catalog = [{'id': r['id'], 'name': r['design'], 'previewEligible': r['previewEligible']} for r in records]
(root / 'src/features/vehicle-configurator/automotiveConcepts.json').write_text(
    json.dumps(catalog, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'ORIGINALS={len(records)} PREVIEW_ELIGIBLE={sum(r["previewEligible"] for r in records)}')
