export type DtiRepeatConfiguration = {
  meters: number
  shippingMethod: 'pickup' | 'standard'
}

export function saveDtiRepeatConfiguration(
  configuration: { meters: number; shippingMethod: string },
  storage?: Pick<Storage, 'setItem'> | null,
): boolean

export function consumeDtiRepeatConfiguration(
  storage?: Pick<Storage, 'getItem' | 'removeItem'> | null,
): DtiRepeatConfiguration | null
