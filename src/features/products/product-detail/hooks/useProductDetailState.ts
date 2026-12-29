import { useMemo, useState } from 'react'
import { getContentByEntryId } from '../../../../catalog/content/contentSelectors'
import { getCatalogPricingResult } from '../../../../lib/catalogPricingAdapter'
import { createCatalogCartItem } from '../../../../lib/catalogCartAdapter'
import { rememberCommerceArtwork } from '../../../cart/utils/commerceArtworkFiles.mjs'
import { addToCart } from '../../../../lib/cart'
import { useCartStore } from '../../../../store/useCartStore'
import { restoreCatalogConfiguration } from '../../../cart/utils/catalogCartConfiguration.mjs'
import { createInitialConfig, getRequiredFieldErrors, updateConfigValue, type ConfigState } from '../../../../lib/configuratorState'
import { getProductById, getProductsByCategory } from '../../../../lib/products'
import type { CatalogCategoryKey } from '../../../../types/product'
import type { ArtworkReferenceAcceptance } from '../../../../domain/storage'
import type { ArtworkPreviewSummary } from '../../../artwork-upload'
import { useLiveToast } from '../../../live-feedback'
import { getProductOptionDefinition } from '../../../product-options'
import { productExperienceContent } from '../data/productExperienceContent'
import { readCommerceStickerRepeatConfiguration } from '../../../account/commerceDtiRepeat.mjs'

function buildDisplayEntry(productId: string) {
  const entry = getProductById(productId)

  if (!entry) {
    return null
  }

  const optionDefinition = getProductOptionDefinition(entry.id)

  if (!optionDefinition) {
    return entry
  }

  const configuratorFields = optionDefinition.fields.map((field) => {
    if (field.type !== 'variant') {
      return field
    }

    const sourceField = entry.configuratorFields.find(
      (candidate) => candidate.key === field.key && candidate.type === 'variant',
    )

    if (sourceField && sourceField.type === 'variant' && sourceField.options.length > 0) {
      return { ...field, options: sourceField.options }
    }

    return field
  })

  return {
    ...entry,
    configuratorFields,
    name: optionDefinition.displayName,
    shortDescription: optionDefinition.hero.description,
    description: optionDefinition.seoDescription,
  }
}

export function useProductDetailState(
  category: CatalogCategoryKey,
  initialProductId?: string,
  allowedProductIds?: string[],
) {
  const { info, success } = useLiveToast()
  const pageConfig = productExperienceContent[category]
  const products = useMemo(() => {
    const categoryProducts = getProductsByCategory(category)

    if (!allowedProductIds?.length) {
      return categoryProducts
    }

    return categoryProducts.filter((product) => allowedProductIds.includes(product.id))
  }, [allowedProductIds, category])
  const resolvedInitialProductId = useMemo(() => {
    if (initialProductId && products.some((product) => product.id === initialProductId)) {
      return initialProductId
    }

    return products[0]?.id ?? ''
  }, [initialProductId, products])
  const [productId, setProductId] = useState(resolvedInitialProductId)
  const [localConfig, setLocalConfig] = useState<ConfigState>(() => {
    const firstEntry = resolvedInitialProductId ? buildDisplayEntry(resolvedInitialProductId) : null
    if (!firstEntry) return {}
    const initialConfig = createInitialConfig(firstEntry)
    if (firstEntry.id !== 'pegatina-sin-laminar') return initialConfig
    return { ...initialConfig, ...readCommerceStickerRepeatConfiguration(window.location.hash) }
  })
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({})
  const editingItem = useCartStore((state) => state.items.find((item) => item.id === state.editingItemId))
  const replaceItem = useCartStore((state) => state.replaceItem)
  const cancelEditingItem = useCartStore((state) => state.cancelEditingItem)

  const editingProductId = editingItem?.catalogEntryId && products.some((product) => product.id === editingItem.catalogEntryId)
    ? editingItem.catalogEntryId
    : null
  const activeProductId = editingProductId ?? productId
  const selectedProduct = useMemo(() => getProductById(activeProductId), [activeProductId])
  const displayEntry = useMemo(() => buildDisplayEntry(activeProductId), [activeProductId])
  const optionDefinition = useMemo(
    () => (selectedProduct ? getProductOptionDefinition(selectedProduct.id) : null),
    [selectedProduct],
  )
  const content = useMemo(() => (selectedProduct ? getContentByEntryId(selectedProduct.id) : null), [selectedProduct])
  const restoredEditConfig = useMemo<ConfigState | null>(() => {
    if (!editingItem || !displayEntry || editingItem.catalogEntryId !== displayEntry.id) return null
    return {
      ...createInitialConfig(displayEntry),
      ...restoreCatalogConfiguration(editingItem.configuration.options, displayEntry.configuratorFields),
      notes: editingItem.configuration.notes ?? '',
      file: editingItem.artwork.fileName === 'Sin archivo adjunto' ? '' : editingItem.artwork.fileName,
    }
  }, [displayEntry, editingItem])
  const [editDraft, setEditDraft] = useState<{ id: string; config: ConfigState } | null>(null)
  const editingThisItem = editingItem?.catalogEntryId === selectedProduct?.id ? editingItem : null
  const config = editingThisItem && restoredEditConfig
    ? editDraft?.id === editingThisItem.id ? editDraft.config : restoredEditConfig
    : localConfig

  const estimate = useMemo(
    () => (displayEntry ? getCatalogPricingResult(displayEntry, config) : null),
    [config, displayEntry],
  )

  const handleConfigChange = (key: string, value: string) => {
    if (!editingThisItem && (key === 'product' || key === 'variant') && getProductById(value)) {
      const nextProduct = buildDisplayEntry(value)

      if (nextProduct) {
        setProductId(value)
        setLocalConfig(createInitialConfig(nextProduct))
        setSelectedFile(null)
        setFieldErrors({})
        setMessage('')
      }

      return
    }

    if (editingThisItem && restoredEditConfig) {
      setEditDraft((current) => ({
        id: editingThisItem.id,
        config: updateConfigValue(current?.id === editingThisItem.id ? current.config : restoredEditConfig, key, value),
      }))
    } else {
      setLocalConfig((current) => updateConfigValue(current, key, value))
    }
    setFieldErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleFileChange = (_key: string, file: File | null) => {
    setSelectedFile(file)
    handleConfigChange('file', file?.name ?? '')
    setFieldErrors((current) => ({ ...current, file: undefined }))
  }

  const handlePrimaryAction = (
    previewSummary?: ArtworkPreviewSummary | null,
    acceptance?: ArtworkReferenceAcceptance | null,
  ) => {
    if (!selectedProduct || !displayEntry) {
      return
    }

    const nextErrors = getRequiredFieldErrors(displayEntry, config)
    setFieldErrors(nextErrors)

    if (selectedProduct.purchaseMode === 'direct' || selectedProduct.purchaseMode === 'hybrid') {
      if (!estimate || Object.keys(nextErrors).length > 0 || !estimate.canAddToCart) {
        return
      }

      const needsArtworkReselection = Boolean(editingThisItem && editingThisItem.artwork.fileName !== 'Sin archivo adjunto')
      if (needsArtworkReselection && !selectedFile) {
        setMessage('Vuelve a seleccionar el archivo de esta línea antes de guardar la configuración.')
        return
      }

      const fileName = config.file || 'Sin archivo adjunto'
      const nextItem = createCatalogCartItem(displayEntry, config, estimate, {
          acceptance: acceptance ?? undefined,
          fileName,
          fileType: selectedFile?.type ?? 'text/plain',
          fileSize: selectedFile?.size ?? 0,
          formatLabel: previewSummary?.formatLabel ?? (fileName === 'Sin archivo adjunto' ? 'Por confirmar' : 'Archivo'),
          notes: config.notes?.trim() ?? '',
          previewSummary: previewSummary ?? undefined,
          productHref: displayEntry.route,
        })
      if (selectedFile) rememberCommerceArtwork(nextItem.id, selectedFile)
      if (editingThisItem) {
        setProductId(editingThisItem.catalogEntryId ?? selectedProduct.id)
        replaceItem(editingThisItem.id, {
          ...nextItem,
          id: editingThisItem.id,
          artwork: { ...nextItem.artwork, itemId: editingThisItem.id },
        })
        setEditDraft(null)
        setMessage(`Cambios guardados en ${selectedProduct.name}.`)
        success('Cambios guardados', `${selectedProduct.name} se ha actualizado en el carrito.`)
      } else {
        addToCart(nextItem)
        setMessage(`${selectedProduct.name} anadido al carrito.`)
        success('Anadido al carrito', `${selectedProduct.name} ya aparece en tu resumen de compra.`)
      }
      return
    }

    setMessage('Configuracion lista para solicitar una propuesta personalizada.')
    info('Configuracion preparada', 'Ya puedes pedir una propuesta con las opciones que acabas de elegir.')
  }

  const cancelEditing = () => {
    if (editingItem?.catalogEntryId) setProductId(editingItem.catalogEntryId)
    setEditDraft(null)
    setSelectedFile(null)
    cancelEditingItem()
  }

  return {
    pageConfig,
    products,
    selectedProduct,
    displayEntry,
    optionDefinition,
    selectedFile,
    config,
    estimate,
    fieldErrors,
    editingItem: editingThisItem,
    cancelEditing,
    message,
    content,
    contentTitle: optionDefinition?.hero.title ?? content?.h1 ?? pageConfig.fallbackTitle,
    contentEyebrow: optionDefinition?.hero.eyebrow ?? content?.eyebrow ?? pageConfig.fallbackEyebrow,
    contentDescription: optionDefinition?.hero.description ?? content?.intro ?? pageConfig.fallbackDescription,
    handleConfigChange,
    handleFileChange,
    handlePrimaryAction,
    isDirectFlow: selectedProduct?.purchaseMode === 'direct' || selectedProduct?.purchaseMode === 'hybrid',
    purchaseMode: selectedProduct?.purchaseMode ?? 'quote',
    pricingMode: selectedProduct?.pricingMode ?? 'quote',
  }
}
