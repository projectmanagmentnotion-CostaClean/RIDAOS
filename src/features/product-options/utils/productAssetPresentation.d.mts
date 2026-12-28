export type ProductAssetDisplayStatus = 'available' | 'mock' | 'required' | 'pending'

export function shouldLoadProductAsset(status: ProductAssetDisplayStatus | string): boolean
export function getProductAssetPresentation(status: ProductAssetDisplayStatus | string): Readonly<{ title: string; detail: string }>
