import type { WishlistItem } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const storageKey = 'wishlist'

function readItems() {
  return readStorage<WishlistItem[]>(storageKey, [])
}

function requireUserId() {
  const userId = getCurrentUserId()
  if (!userId) throw new ApiError('برای استفاده از علاقه‌مندی‌ها وارد شوید.')
  return userId
}

// The current user's items. A guest has none.
// Phase 2: GET /api/wishlist/
export async function getWishlist(): Promise<WishlistItem[]> {
  const userId = getCurrentUserId()
  return readItems().filter((item) => item.user_id === userId)
}

// Phase 2: POST /api/wishlist/
export async function addToWishlist(productId: string): Promise<void> {
  const userId = requireUserId()
  await removeFromWishlist(productId)
  writeStorage(storageKey, [...readItems(), { user_id: userId, product_id: productId }])
}

// Phase 2: DELETE /api/wishlist/<product id>/
export async function removeFromWishlist(productId: string): Promise<void> {
  const userId = requireUserId()
  const others = readItems().filter(
    (item) => item.user_id !== userId || item.product_id !== productId,
  )
  writeStorage(storageKey, others)
}
