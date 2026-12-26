import { findVariant } from '@/features/products/productsApi'
import type { CartItem } from '@/shared/types/models'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const guestCartKey = 'cart-guest'

// Each user has a cart of their own. A guest uses the guest cart.
function getCartKey() {
  const userId = getCurrentUserId()
  return userId ? `cart-${userId}` : guestCartKey
}

export async function getCart(): Promise<CartItem[]> {
  return readStorage<CartItem[]>(getCartKey(), [])
}

// Adds to the current cart, but never more than the stock.
export async function addToCart(variantId: string, addedQuantity = 1): Promise<void> {
  const variant = await findVariant(variantId)
  if (!variant) return

  const items = await getCart()
  const oldQuantity = items.find((item) => item.variant_id === variantId)?.quantity ?? 0
  const quantity = Math.min(oldQuantity + addedQuantity, variant.stock)
  if (quantity === 0) return

  const otherItems = items.filter((item) => item.variant_id !== variantId)
  writeStorage(getCartKey(), [...otherItems, { variant_id: variantId, quantity }])
}

// Runs right after login: moves the guest cart into the user's cart.
export async function moveGuestCartToUser(): Promise<void> {
  const guestItems = readStorage<CartItem[]>(guestCartKey, [])
  writeStorage(guestCartKey, [])

  for (const item of guestItems) {
    await addToCart(item.variant_id, item.quantity)
  }
}
