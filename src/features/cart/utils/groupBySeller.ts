import type { CartLine } from '@/shared/types/models'

export type SellerGroup = {
  seller_id: string
  seller_name: string
  items: CartLine[]
}

// Each group becomes one package of the order. The order of the cart does not change.
export function groupBySeller(items: CartLine[]): SellerGroup[] {
  const groups = new Map<string, SellerGroup>()
  for (const item of items) {
    const { seller_id, seller_name } = item
    const group = groups.get(seller_id) ?? { seller_id, seller_name, items: [] }
    group.items.push(item)
    groups.set(seller_id, group)
  }
  return [...groups.values()]
}
