import { findVariant } from '@/features/products/productsApi'
import type { CartItem } from '@/shared/types/models'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const storageKey = 'cart'

export async function getCart(): Promise<CartItem[]> {
  return readStorage<CartItem[]>(storageKey, [])
}

// Adds one item, but never more than the stock.
export async function addToCart(variantId: string): Promise<void> {
  const variant = await findVariant(variantId)
  const items = await getCart()
  const quantity = items.find((item) => item.variant_id === variantId)?.quantity ?? 0
  if (!variant || quantity >= variant.stock) return

  const otherItems = items.filter((item) => item.variant_id !== variantId)
  writeStorage(storageKey, [...otherItems, { variant_id: variantId, quantity: quantity + 1 }])
}
