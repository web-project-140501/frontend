import { findVariant } from '@/features/products/api/productsApi'
import type { CartItem, CartLine } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'
import { calculateTotals, type CartTotals } from '../utils/totals'

const guestCartKey = 'cart-guest'

// Each user has a cart of their own. A guest uses the guest cart.
function getCartKey() {
  const userId = getCurrentUserId()
  return userId ? `cart-${userId}` : guestCartKey
}

function readCart() {
  return readStorage<CartItem[]>(getCartKey(), [])
}

// Prepare the cart change for the same storage write as the paid order.
export function cartAfterPurchase(quantities: Map<string, number>) {
  const remaining = readCart().flatMap(({ variant_id, quantity }) => {
    const left = quantity - (quantities.get(variant_id) ?? 0)
    return left > 0 ? [{ variant_id, quantity: left }] : []
  })
  return { [getCartKey()]: remaining }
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

// Phase 2: GET /api/cart/totals/
export async function getCartTotals(): Promise<CartTotals> {
  return calculateTotals(await getCart())
}

// Normal additions and guest transfers obey the same stock limit.
function withItem(items: CartItem[], variantId: string, addedQuantity: number): CartItem[] {
  const variant = findVariant(variantId)?.variant
  if (!variant) return items

  const oldQuantity = items.find((item) => item.variant_id === variantId)?.quantity ?? 0
  const quantity = Math.min(oldQuantity + addedQuantity, variant.stock)
  if (quantity === 0) return items

  const otherItems = items.filter((item) => item.variant_id !== variantId)
  return [...otherItems, { variant_id: variantId, quantity }]
}

// Phase 2: POST /api/cart/items/
export async function addToCart(variantId: string, addedQuantity = 1): Promise<void> {
  const items = readCart()
  const next = withItem(items, variantId, addedQuantity)
  if (next !== items) writeStorage(getCartKey(), next)
}

// Unlike addToCart, this sets the exact quantity and keeps the item in its place.
// Phase 2: PATCH /api/cart/items/<variant id>/
export async function setQuantity(variantId: string, quantity: number): Promise<void> {
  const items = readCart()
  const variant = findVariant(variantId)?.variant
  if (!variant || !items.some((item) => item.variant_id === variantId)) {
    throw new ApiError('این کالا دیگر در سبد شما نیست.')
  }
  if (variant.stock <= 0) throw new ApiError('این کالا ناموجود شده است.')
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new ApiError('تعداد باید یک عدد صحیح و حداقل ۱ باشد.')
  }
  if (quantity > variant.stock) {
    throw new ApiError(`فقط ${variant.stock.toLocaleString('fa-IR')} عدد از این کالا موجود است.`)
  }

  writeStorage(
    getCartKey(),
    items.map((item) => (item.variant_id === variantId ? { ...item, quantity } : item)),
  )
}

// Phase 2: DELETE /api/cart/items/<variant id>/
export async function removeFromCart(variantId: string): Promise<void> {
  writeStorage(
    getCartKey(),
    readCart().filter((item) => item.variant_id !== variantId),
  )
}

// Runs right after login: moves the guest cart into the user's cart.
// Phase 2: POST /api/cart/merge/
export async function moveGuestCartToUser(): Promise<void> {
  const guestItems = readStorage<CartItem[]>(guestCartKey, [])
  const key = getCartKey()
  if (key === guestCartKey || !guestItems.length) return

  const previous = readCart()
  const merged = guestItems.reduce(
    (items, item) => withItem(items, item.variant_id, item.quantity),
    previous,
  )
  try {
    writeStorage(key, merged)
    try {
      writeStorage(guestCartKey, [])
    } catch (error) {
      // Keep the next login from adding the same items twice.
      writeStorage(key, previous)
      throw error
    }
  } catch {
    throw new ApiError('سبد مهمان منتقل نشد. فضای مرورگر را بررسی کنید و دوباره وارد شوید.')
  }
}
