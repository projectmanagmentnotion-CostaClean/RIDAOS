// Coordinates on the 1600 × 900 generic pilot images. Each study keeps its
// own camera and uses the same base for every coverage selection.
export const VEHICLE_STUDIES = Object.freeze({
  S: {
    image: '/assets/editorial/pilot-concepts/van-compact-concept-r01.webp',
    rear: 'M1050 251 L1271 266 L1310 312 L1320 400 L1068 407 Z',
    door: 'M854 444 L1068 421 L1076 628 L857 650 Z',
    front: 'M435 390 L755 392 L817 447 L683 493 L352 467 Z',
    stripe: 'M855 575 L1198 543 L1204 565 L858 601 Z',
  },
  M: {
    image: '/assets/editorial/pilot-concepts/van-master-concept-r01.webp',
    rear: 'M315 308 L467 281 L454 425 L311 427 Z',
    door: 'M469 282 L630 260 L626 450 L458 440 Z',
    front: 'M830 421 L1139 424 L1254 499 L1059 490 L902 470 Z',
    stripe: 'M311 462 L630 470 L784 483 L781 505 L310 487 Z',
  },
  L: {
    image: '/assets/editorial/pilot-concepts/van-large-concept-r01.webp',
    rear: 'M315 305 L570 280 L562 453 L302 451 Z',
    door: 'M576 279 L774 267 L768 460 L567 454 Z',
    front: 'M952 443 L1216 446 L1302 502 L1115 495 L1002 466 Z',
    stripe: 'M304 466 L767 478 L949 491 L943 513 L303 491 Z',
  },
})

export function getVehicleStudy(size, coverage) {
  const study = VEHICLE_STUDIES[size]
  if (!study) return null
  const paths = coverage === 'basica' ? [study.stripe]
    : coverage === 'parcial' ? [study.rear]
      : coverage === 'semi-integral' ? [study.rear, study.door, study.stripe]
        : coverage === 'integral' ? [study.rear, study.door, study.front, study.stripe] : null
  return paths ? { image: study.image, paths } : null
}
