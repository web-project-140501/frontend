import { getAddresses } from '@/features/account/api/addressesApi'
import { prepareNotifications } from '@/features/account/api/notificationsApi'
import { getCurrentUser } from '@/features/auth/api/authApi'
import { getCart, cartAfterPurchase } from '@/features/cart/api/cartApi'
import { groupBySeller } from '@/features/cart/utils/groupBySeller'
import {
  calculateTotals,
  discountAmount,
  getShippingCost,
  shippingMethods,
  type CartTotals,
  type ShippingMethod,
} from '@/features/cart/utils/totals'
import { findVariant } from '@/features/products/api/productsApi'
import { mockDiscountCodes, mockOrders } from '@/shared/mock/orders'
import { mockProducts } from '@/shared/mock/products'
import type { Address, DiscountCode, Order, Product } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage, writeStorageBatch } from '@/shared/utils/storage'
import { getCodeProblem, normalizeCode } from '../utils/discountCode'

export type CheckoutChoices = {
  address_id: string | null
  shipping_method: ShippingMethod
  discount_code: string | null
}

export type Checkout = {
  revision: string
  address: Address | null
  shipping_options: { value: ShippingMethod; label: string; cost: number }[]
  // Why the chosen code gives no discount now, such as a cart that became too small.
  discount_problem: string | null
  totals: CartTotals
}

function save<T>(key: string, value: T) {
  try {
    writeStorage(key, value)
  } catch {
    throw new ApiError('ذخیره انجام نشد. فضای مرورگر را بررسی کنید.')
  }
}

function readOrders() {
  return readStorage<Order[]>('orders', mockOrders)
}

function readCodes() {
  return readStorage<DiscountCode[]>('discount_codes', mockDiscountCodes)
}

function findDiscountCode(text: string, codes = readCodes()) {
  return codes.find(({ code }) => normalizeCode(code) === normalizeCode(text))
}

function consumeDiscount(order: Order) {
  if (!order.discount_code) return {}
  const codes = readCodes()
  const code = findDiscountCode(order.discount_code, codes)
  const problem = getCodeProblem(code, order.items_total)
  if (problem) throw new ApiError(problem)
  if (!code || discountAmount(order.items_total, code.percent) !== order.discount_total) {
    throw new ApiError('مبلغ تخفیف تغییر کرده است. سفارش را دوباره بررسی کنید.')
  }

  return {
    discount_codes: codes.map((item) =>
      item.id === code.id ? { ...item, used_count: item.used_count + 1 } : item,
    ),
  }
}

// Returns what the choices lead to, without saving anything. The first address is used until the
// user picks one.
// Phase 2: POST /api/checkout/preview/
export async function getCheckout(choices: CheckoutChoices): Promise<Checkout> {
  const { address_id, shipping_method, discount_code } = choices
  const items = await getCart()
  const addresses = await getAddresses()

  const code = discount_code ? findDiscountCode(discount_code) : undefined
  const { items_total } = calculateTotals(items)
  const discount_problem = discount_code ? getCodeProblem(code, items_total) : null

  const address = addresses.find(({ id }) => id === address_id) ?? addresses[0] ?? null
  // A retry is only valid for the exact basket and delivery details the customer saw.
  const lines = items.map(({ variant_id, price, quantity }) => [variant_id, price, quantity])
  return {
    revision: JSON.stringify([
      lines,
      address,
      shipping_method,
      code?.code,
      code?.percent,
      discount_problem,
    ]),
    address,
    shipping_options: (Object.keys(shippingMethods) as ShippingMethod[]).map((value) => ({
      value,
      label: shippingMethods[value].label,
      cost: calculateTotals(items, { shippingMethod: value }).shipping_total,
    })),
    discount_problem,
    totals: calculateTotals(items, {
      discountPercent: code && !discount_problem ? code.percent : 0,
      shippingMethod: shipping_method,
    }),
  }
}

// Returns the clean form of a code that can be used, or throws why it cannot.
// Phase 2: POST /api/discount-codes/check/
export async function checkDiscountCode(text: string): Promise<string> {
  const discount_code = normalizeCode(text)
  if (!discount_code) throw new ApiError('کد تخفیف را وارد کنید.')

  const { items_total } = calculateTotals(await getCart())
  const problem = getCodeProblem(findDiscountCode(discount_code), items_total)
  if (problem) throw new ApiError(problem)
  return discount_code
}

function getNextNumber(orders: Order[]) {
  return String(Math.max(10000, ...orders.map(({ number }) => Number(number))) + 1)
}

// Makes an order that waits for the payment. The cart and the stock do not change yet.
// Phase 2: POST /api/orders/
export async function createOrder(input: CheckoutChoices): Promise<Order> {
  const user = await getCurrentUser()
  if (!user) throw new ApiError('اول وارد حساب شوید.')

  const address = (await getAddresses()).find(({ id }) => id === input.address_id)
  if (!address) throw new ApiError('یک نشانی انتخاب کنید.')

  const items = await getCart()
  const { items_total, can_checkout } = calculateTotals(items)
  if (!items.length) throw new ApiError('سبد شما خالی است.')
  if (!can_checkout) throw new ApiError('موجودی بعضی کالاها کافی نیست. سبد را بررسی کنید.')

  const code = input.discount_code ? findDiscountCode(input.discount_code) : undefined
  const problem = input.discount_code ? getCodeProblem(code, items_total) : null
  if (problem) throw new ApiError(problem)

  const totals = calculateTotals(items, {
    discountPercent: code?.percent,
    shippingMethod: input.shipping_method,
  })
  const orders = readOrders()
  const created_at = new Date().toISOString()
  const order: Order = {
    id: crypto.randomUUID(),
    number: getNextNumber(orders),
    user_id: user.id,
    created_at,
    payment_status: 'pending',
    address,
    discount_code: code?.code ?? null,
    items_total: totals.items_total,
    discount_total: totals.discount_total,
    shipping_total: totals.shipping_total,
    total: totals.total,
    // Each seller sends their own package.
    packages: groupBySeller(items).map((group) => ({
      id: crypto.randomUUID(),
      seller_id: group.seller_id,
      seller_name: group.seller_name,
      status: 'pending',
      shipping_method: shippingMethods[input.shipping_method].label,
      shipping_cost: getShippingCost(group.items, input.shipping_method),
      tracking_code: null,
      items: group.items.map(
        ({ product_id, variant_id, title, variant_name, price, quantity }) => ({
          id: crypto.randomUUID(),
          product_id,
          variant_id,
          title,
          variant_name,
          price,
          quantity,
        }),
      ),
      history: [
        { status: 'pending', changed_at: created_at, changed_by: user.name, note: 'سفارش ثبت شد.' },
      ],
    })),
  }
  save('orders', [...orders, order])
  return order
}

// The payment is a mock, so the page says if it succeeds. Only a paid order lowers the stock and
// leaves the cart. A failed one can be paid again.
// Phase 2: POST /api/orders/<order id>/pay/
export async function payOrder(orderId: string, succeeds: boolean): Promise<Order> {
  const cart = await getCart()
  const addresses = await getAddresses()
  const orders = readOrders()
  const order = orders.find(({ id, user_id }) => id === orderId && user_id === getCurrentUserId())
  if (!order) throw new ApiError('این سفارش پیدا نشد.')
  if (order.payment_status === 'paid') throw new ApiError('این سفارش قبلاً پرداخت شده است.')

  const items = order.packages.flatMap((orderPackage) => orderPackage.items)
  const updated: Order = { ...order, payment_status: succeeds ? 'paid' : 'failed' }
  const updatedOrders = orders.map((item) => (item.id === orderId ? updated : item))
  if (!succeeds) {
    save('orders', updatedOrders)
    return updated
  }

  // Someone else may have bought the last one since the order was made.
  const missing = items.find(
    ({ variant_id, quantity }) => (findVariant(variant_id)?.variant.stock ?? 0) < quantity,
  )
  if (missing) throw new ApiError(`موجودی «${missing.title}» دیگر کافی نیست.`)

  const current = new Map(cart.map((line) => [line.variant_id, line]))
  const changed = items.some(({ variant_id, price, quantity }) => {
    const line = current.get(variant_id)
    return !line || line.price !== price || line.quantity !== quantity
  })
  const address = addresses.find(({ id }) => id === order.address.id)
  if (
    changed ||
    cart.length !== items.length ||
    JSON.stringify(address) !== JSON.stringify(order.address)
  ) {
    throw new ApiError('سبد یا نشانی تغییر کرده است. جزئیات سفارش را دوباره بررسی کنید.')
  }

  const quantities = new Map(items.map(({ variant_id, quantity }) => [variant_id, quantity]))
  const products = readStorage<Product[]>('products', mockProducts)
  const nextProducts = products.map((product) => ({
    ...product,
    variants: product.variants.map((variant) => ({
      ...variant,
      stock: variant.stock - (quantities.get(variant.id) ?? 0),
    })),
  }))
  const number = Number(order.number).toLocaleString('fa-IR', { useGrouping: false })
  writeStorageBatch({
    products: nextProducts,
    orders: updatedOrders,
    ...cartAfterPurchase(quantities),
    ...consumeDiscount(order),
    ...prepareNotifications([
      { user_id: order.user_id, kind: 'order', text: `پرداخت سفارش ${number} انجام شد.` },
    ]),
  })
  return updated
}
