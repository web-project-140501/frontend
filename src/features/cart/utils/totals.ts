import type { CartLine } from '@/shared/types/models'
import { groupBySeller } from './groupBySeller'

// For now, until the group agrees on the prices. See docs/dev.md.
export const shippingMethods = {
  regular: { label: 'پست معمولی', cost: 60000, free_from: 2000000 },
  express: { label: 'پست پیشتاز', cost: 90000, free_from: Infinity },
}
export type ShippingMethod = keyof typeof shippingMethods

export type CartTotals = {
  // The items before and after the sellers' own discounts, and the difference.
  original_total: number
  sale_total: number
  items_total: number
  // Only from a discount code.
  discount_total: number
  shipping_total: number
  total: number
  package_count: number
  // False while an item is sold out or its quantity is more than the stock.
  can_checkout: boolean
}

function sumItems(items: CartLine[]) {
  return items.reduce((sum, { price, quantity }) => sum + price * quantity, 0)
}

// Each seller sends their own package, so each one has its own shipping cost.
export function getShippingCost(items: CartLine[], method: ShippingMethod) {
  const { cost, free_from } = shippingMethods[method]
  return sumItems(items) >= free_from ? 0 : cost
}

export function discountAmount(itemsTotal: number, percent: number) {
  return Math.floor((itemsTotal * percent) / 100)
}

// The only place that calculates the totals. The discount is a percent of the items, without
// the shipping. Sold-out items do not count.
export function calculateTotals(
  items: CartLine[],
  { discountPercent = 0, shippingMethod = 'regular' as ShippingMethod } = {},
): CartTotals {
  const available = items.filter(({ stock }) => stock > 0)
  const packages = groupBySeller(available)

  const items_total = sumItems(available)
  const sale_total = available.reduce(
    (sum, { price, original_price, quantity }) =>
      sum + Math.max(0, (original_price ?? price) - price) * quantity,
    0,
  )
  const discount_total = discountAmount(items_total, discountPercent)
  const shipping_total = packages.reduce(
    (sum, group) => sum + getShippingCost(group.items, shippingMethod),
    0,
  )

  return {
    original_total: items_total + sale_total,
    sale_total,
    items_total,
    discount_total,
    shipping_total,
    total: items_total - discount_total + shipping_total,
    package_count: packages.length,
    can_checkout: items.length > 0 && items.every(({ quantity, stock }) => quantity <= stock),
  }
}
