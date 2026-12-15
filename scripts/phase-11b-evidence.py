"""Record local asset measurements without copying private images or contact data."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

root = Path(__file__).resolve().parents[1]
originals = root / 'phase11b-automotive.local'
review = root / 'review-assets/automotive'
records = json.loads((originals / 'review-records.json').read_text(encoding='utf-8'))
historical = json.loads((root / 'qa-artifacts/phase11b-automotive-private-inventory.json').read_text(encoding='utf-8'))

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def measure(path):
    with Image.open(path) as image:
        alpha = image.getchannel('A') if 'A' in image.getbands() else None
        visible = alpha.point(lambda value: 255 if value > 64 else 0).getbbox() if alpha else None
        return {
            'format': image.format, 'dimensions': list(image.size),
            'alpha_extrema': list(alpha.getextrema()) if alpha else None,
            'visible_bounds_alpha_gt_64': list(visible) if visible else None,
            'visible_touches_canvas_edge': bool(visible and (visible[0] == 0 or visible[1] == 0 or visible[2] == image.width or visible[3] == image.height)) if alpha else None,
            'bytes': path.stat().st_size, 'sha256': digest(path),
        }

recovered = []
for record in records:
    source = originals / (record['source'] + '.png')
    variants = {size: measure(review / (record['id'] + '-' + size + '.webp'))
                for size in ('desktop', 'mobile', 'thumb')}
    references = [measure(path) for path in sorted(review.glob(record['id'] + '-reference-*.webp'))]
    recovered.append({
        'id': record['id'], 'design': record['title'], 'source': record['source'],
        'provenance': 'Magnific existing output, GPT 2.6',
        'classification': 'AI_CONCEPT', 'rights': record['rights'],
        'approval': 'OWNER_APPROVAL_PENDING', 'privacy': record['privacy'],
        'usage': 'protected Preview privacy review only', 'privacyRegions': record.get('privacyRegions'), 'original': measure(source), 'variants': variants,
        'reference_previews': references,
    })

history = [{key: item[key] for key in ('id', 'source_index', 'sha256', 'dimensions', 'bytes',
                                     'view', 'pair_candidate', 'rights', 'quality', 'publication')}
           for item in historical['assets']]
report = {
    'scope': 'Measurements only. Originals and references remain local; corrected derivatives may be staged for protected Preview review only.',
    'recovered': recovered, 'historical_references': history,
    'configurator': {'combinations': 16, 'approved_photographs': 0, 'fallback': 'SVG concepts'},
}
target = root / 'docs/ridaos-cinematic-commerce/phase-11b-automotive-evidence.json'
target.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'RECOVERED={len(recovered)} VARIANTS={len(recovered)*3} HISTORICAL={len(history)}')
