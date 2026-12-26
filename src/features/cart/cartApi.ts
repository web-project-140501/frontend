import { readStorage, writeStorage } from '@/shared/utils/storage'

const storageKey = 'cart'

export type CartItem = {
  productId: string
  quantity: number
}

export type AddToCartInput = {
  productId: string
  stock: number
}

export async function getCart(): Promise<CartItem[]> {
  return readStorage<CartItem[]>(storageKey, [])
}

export async function addToCart({ productId, stock }: AddToCartInput): Promise<void> {
  const items = readStorage<CartItem[]>(storageKey, [])
  const quantity = items.find((item) => item.productId === productId)?.quantity ?? 0
  if (quantity >= stock) return

  const otherItems = items.filter((item) => item.productId !== productId)
  writeStorage(storageKey, [...otherItems, { productId, quantity: quantity + 1 }])
}
