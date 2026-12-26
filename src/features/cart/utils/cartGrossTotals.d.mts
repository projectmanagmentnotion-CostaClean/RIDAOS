export function calculateCartGrossTotals(
  items: Array<{ pricing: { total: number; vatIncluded?: boolean }; lineQuantity?: number }>,
  shipping: { price: number; vatIncluded?: boolean },
  taxRate?: number,
): { subtotal: number; taxes: number; total: number }
