import { mkdir, writeFile } from 'node:fs/promises'
import { VEHICLE_COMBINATIONS } from '../src/features/vehicle-configurator/vehicleOptions.mjs'
import { getVehicleConceptGeometry } from '../src/features/vehicle-configurator/vehicleConcept.mjs'
import { getVehicleVisualAsset } from '../src/features/vehicle-configurator/vehicleVisualAssets.mjs'

// Static equivalents of the existing interactive illustration, for reduced motion.
const root = new URL('../public/', import.meta.url)
await mkdir(new URL('assets/editorial/vehicles/configurator-concepts/', root), { recursive: true })
for (const { id, size, coverage } of VEHICLE_COMBINATIONS) {
  const { rear, wheel, bodyPath, coveragePath } = getVehicleConceptGeometry(size, coverage)
  const opacity = { basica: '.48', parcial: '.3', 'semi-integral': '.34', integral: '.4' }[coverage]
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 290" width="640" height="290">
<title>Ilustración conceptual ${id}</title>
<defs><linearGradient id="body" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#2c3231"/><stop offset=".55" stop-color="#151a1a"/><stop offset="1" stop-color="#0b0e0e"/></linearGradient><linearGradient id="window" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#b4d5d3" stop-opacity=".42"/><stop offset="1" stop-color="#446261" stop-opacity=".16"/></linearGradient></defs>
<path d="${bodyPath}" fill="url(#body)" stroke="#9ab4af" stroke-opacity=".56" stroke-width="2"/>
<path d="${coveragePath}" fill="#d9ff00" opacity="${opacity}"/>
<path d="M424 101h-93v93h182l-59-76c-7-11-17-17-30-17Z" fill="url(#window)" stroke="#83a8a4" stroke-opacity=".52" stroke-width="1.5"/>
<path d="M310 101H${rear + 14}v93h${310 - rear - 14}v-93Z" fill="#202827" stroke="#83a8a4" stroke-opacity=".28" stroke-width="1.5"/>
<path d="M310 100v127M${rear + 14} 100v126M521 196h28M${rear - 2} 197h18" fill="none" stroke="#c5d2ce" stroke-opacity=".42" stroke-width="2"/>
<path d="M${rear + 22} 211h${448 - rear}" fill="none" stroke="#e2ff41" stroke-opacity=".56" stroke-width="2"/>
<path d="M${rear - 16} 212h29M528 212h20" fill="none" stroke="#e2ff41" stroke-opacity=".72" stroke-width="4"/>
${[wheel, 463].map((x) => `<circle cx="${x}" cy="231" r="34" fill="#090b0b" stroke="#8c9995" stroke-width="3"/><circle cx="${x}" cy="231" r="15" fill="#252b29" stroke="#c4d2cc" stroke-opacity=".48" stroke-width="2"/>`).join('')}
<path d="M${rear - 8} 248h${492 - rear}M${rear + 11} 80h${315 - rear}" fill="none" stroke="#e2ff41" stroke-opacity=".2" stroke-width="1"/>
</svg>\n`
  await writeFile(new URL(getVehicleVisualAsset(id).path.slice(1), root), svg)
}
