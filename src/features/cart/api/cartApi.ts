import { findVariant } from '@/features/products/api/productsApi'
import type { CartItem, CartLine } from '@/shared/types/models'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const guestCartKey = 'cart-guest'

// Each user has a cart of their own. A guest uses the guest cart.
function getCartKey() {
  const userId = getCurrentUserId()
  return userId ? `cart-${userId}` : guestCartKey
}

function readCart() {
  return readStorage<CartItem[]>(getCartKey(), [])
}

// Returns everything the cart page shows. A product that no longer exists is left out.
// Phase 2: GET /api/cart/. The cart of a guest stays in the browser.
export async function getCart(): Promise<CartLine[]> {
  return readCart().flatMap((item) => {
    const found = findVariant(item.variant_id)
    if (!found) return []

    const { product, variant } = found
    return {
      ...item,
      product_id: product.id,
      title: product.title,
      variant_name: variant.name,
      image: product.images[0],
      seller_id: product.seller_id,
      seller_name: product.seller_name,
      price: variant.price,
      original_price: variant.original_price,
      stock: variant.stock,
    }
  })
}

// Adds to the current cart, but never more than the stock.
// Phase 2: POST /api/cart/items/
export async function addToCart(variantId: string, addedQuantity = 1): Promise<void> {
  const variant = findVariant(variantId)?.variant
  if (!variant) return

  const items = readCart()
  const oldQuantity = items.find((item) => item.variant_id === variantId)?.quantity ?? 0
  const quantity = Math.min(oldQuantity + addedQuantity, variant.stock)
  if (quantity === 0) return

  const otherItems = items.filter((item) => item.variant_id !== variantId)
  writeStorage(getCartKey(), [...otherItems, { variant_id: variantId, quantity }])
}

// Runs right after login: moves the guest cart into the user's cart.
// Phase 2: POST /api/cart/merge/
export async function moveGuestCartToUser(): Promise<void> {
  const guestItems = readStorage<CartItem[]>(guestCartKey, [])
  writeStorage(guestCartKey, [])

  for (const item of guestItems) {
    await addToCart(item.variant_id, item.quantity)
  }
}
