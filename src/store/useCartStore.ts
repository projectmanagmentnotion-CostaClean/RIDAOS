import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartItem } from '../types/ecommerce'
import type { QuoteCartDraft } from '../features/cart/types/cart.types'
import { migrateCartState } from '../features/cart/utils/migrateCartState.mjs'

type CartStore = {
  items: CartItem[]
  quoteDrafts: QuoteCartDraft[]
  couponCode: string
  shippingMethod: string
  addItem: (item: CartItem) => void
  addQuoteDraft: (draft: QuoteCartDraft) => void
  removeItem: (id: string) => void
  removeQuoteDraft: (id: string) => void
  updateItemQuantity: (id: string, quantity: number) => void
  setCouponCode: (code: string) => void
  setShippingMethod: (method: string) => void
  clearOrderItems: () => void
  clearCart: () => void
  getTotal: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      quoteDrafts: [],
      couponCode: '',
      shippingMethod: 'pickup',
      addItem: (item) =>
        set((state) => ({
          items: [...state.items, { ...item, lineQuantity: item.lineQuantity ?? 1 }],
        })),
      addQuoteDraft: (draft) =>
        set((state) => ({ quoteDrafts: [...state.quoteDrafts, draft] })),
      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        })),
      removeQuoteDraft: (id) =>
        set((state) => ({ quoteDrafts: state.quoteDrafts.filter((draft) => draft.id !== id) })),
      updateItemQuantity: (id, quantity) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id
              ? {
                  ...item,
                  lineQuantity: Math.max(1, Math.round(quantity)),
                }
              : item,
          ),
        })),
      setCouponCode: (code) => set({ couponCode: code }),
      setShippingMethod: (method) => set({ shippingMethod: method }),
      clearOrderItems: () => set({ items: [], couponCode: '', shippingMethod: 'pickup' }),
      clearCart: () => set({ items: [], quoteDrafts: [], couponCode: '', shippingMethod: 'pickup' }),
      getTotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.pricing.total * (item.lineQuantity ?? 1),
          0,
        ),
    }),
    {
      name: 'ridaosprint-cart',
      version: 3,
      migrate: (persistedState, version) => migrateCartState(persistedState, version),
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
