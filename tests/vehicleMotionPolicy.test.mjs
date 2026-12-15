import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8')

test('vehicle motion keeps the drawing stable and scopes geometry animation to motion preference', async () => {
  const component = await source('src/features/vehicle-configurator/VehicleConfigurator.tsx')
  const styles = await source('src/features/vehicle-configurator/vehicleConfigurator.css')
  assert.match(component, /gsap\.matchMedia\(\)/)
  assert.match(component, /prefers-reduced-motion: no-preference/)
  assert.match(component, /gsap\.fromTo\(svgRef\.current, \{ opacity: 0.55 \}/)
  assert.doesNotMatch(component, /attr: \{ d: previous/)
  assert.match(component, /return \(\) => media\.revert\(\)/)
  assert.doesNotMatch(component, /className="vehicle-concept__van" key=/)
  assert.match(styles, /vehicle-coverage-reveal/)
  assert.match(styles, /prefers-reduced-motion: reduce/)
})
