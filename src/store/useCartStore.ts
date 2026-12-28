import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { CartItem } from '../types/ecommerce'
import { migrateLegacyDtiCartState } from '../features/cart/utils/migrateLegacyDtiCart.mjs'
import { catalogEntries } from '../catalog/registry/catalogRegistry'
import { sanitizePersistedCartState } from '../features/cart/utils/persistedCartState.mjs'
import { clearCommerceArtworkFiles, forgetCommerceArtwork } from '../features/cart/utils/commerceArtworkFiles.mjs'

type CartStore = {
  items: CartItem[]
  editingItemId: string | null
  couponCode: string
  shippingMethod: string
  addItem: (item: CartItem) => void
  removeItem: (id: string) => void
  updateItemQuantity: (id: string, quantity: number) => void
  beginEditingItem: (id: string) => void
  replaceItem: (id: string, item: CartItem) => void
  cancelEditingItem: () => void
  setCouponCode: (code: string) => void
  setShippingMethod: (method: string) => void
  clearCart: () => void
  getTotal: () => number
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      editingItemId: null,
      couponCode: '',
      shippingMethod: 'pickup',
      addItem: (item) =>
        set((state) => ({
          items: [...state.items, { ...item, lineQuantity: item.lineQuantity ?? 1 }],
        })),
      removeItem: (id) =>
        set((state) => {
          forgetCommerceArtwork(id)
          return {
            items: state.items.filter((item) => item.id !== id),
            editingItemId: state.editingItemId === id ? null : state.editingItemId,
          }
        }),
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
      beginEditingItem: (id) => set({ editingItemId: id }),
      replaceItem: (id, item) =>
        set((state) => ({
          items: state.items.map((current) => current.id === id
            ? { ...item, id, lineQuantity: current.lineQuantity ?? 1 }
            : current),
          editingItemId: state.editingItemId === id ? null : state.editingItemId,
        })),
      cancelEditingItem: () => set({ editingItemId: null }),
      setCouponCode: (code) => set({ couponCode: code }),
      setShippingMethod: (method) => set({ shippingMethod: method }),
      clearCart: () => {
        clearCommerceArtworkFiles()
        set({ items: [], couponCode: '', shippingMethod: 'pickup', editingItemId: null })
      },
      getTotal: () =>
        get().items.reduce(
          (sum, item) => sum + item.pricing.total * (item.lineQuantity ?? 1),
          0,
        ),
    }),
    {
      name: 'ridaosprint-cart',
      version: 3,
      migrate: (persistedState, version) => {
        const normalized = version < 2 ? migrateLegacyDtiCartState(persistedState) : persistedState
        return sanitizePersistedCartState(normalized, catalogEntries)
      },
      partialize: (state) => sanitizePersistedCartState(state, catalogEntries),
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
