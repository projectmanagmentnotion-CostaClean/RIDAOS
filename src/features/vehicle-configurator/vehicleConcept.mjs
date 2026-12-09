const SIZE_GEOMETRY = Object.freeze({
  S: Object.freeze({ rear: 166, wheel: 244 }),
  M: Object.freeze({ rear: 126, wheel: 204 }),
  L: Object.freeze({ rear: 86, wheel: 164 }),
  XL: Object.freeze({ rear: 46, wheel: 124 }),
})

const COVERAGE_IDS = new Set(['basica', 'parcial', 'semi-integral', 'integral'])

export function getVehicleConceptGeometry(size, coverage) {
  const { rear, wheel } = SIZE_GEOMETRY[size] ?? SIZE_GEOMETRY.L
  const bodyPath = `M${rear} 83h${428 - rear}c16 0 29 7 39 20l70 91c6 8 9 18 9 28v25H${rear - 24}v-35c0-17 5-32 14-48l10-17V83Z`
  const coveragePath = coverage === 'basica'
    ? `M${rear + 8} 180h${310 - rear - 12}v8H${rear + 8}z`
    : coverage === 'parcial'
      ? `M${rear + 8} 143h${310 - rear - 8}v46H${rear + 8}z`
      : coverage === 'semi-integral'
        ? `M${rear + 8} 101h${415 - rear - 8}v88H${rear + 8}z`
        : coverage === 'integral'
          ? bodyPath
          : null

  return Object.freeze({
    rear,
    wheel,
    bodyPath,
    coveragePath: COVERAGE_IDS.has(coverage) ? coveragePath : null,
  })
}
