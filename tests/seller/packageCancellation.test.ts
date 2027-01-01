import { afterEach, expect, test, vi } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { addToCart } from '@/features/cart/api/cartApi'
import { createOrder, payOrder } from '@/features/checkout/api/checkoutApi'
import { updateSellerPackageStatus } from '@/features/seller/api/sellerOrdersApi'
import type { Product } from '@/shared/types/models'
import { readStorage } from '@/shared/utils/storage'

afterEach(() => vi.restoreAllMocks())

function stock(id: string) {
  return readStorage<Product[]>('products', [])
    .flatMap((product) => product.variants)
    .find((variant) => variant.id === id)?.stock
}

async function payAndSwitchToSeller() {
  await loginDemo('customer')
  await addToCart('tshirt-1', 2)
  await addToCart('tshirt-2', 1)
  await addToCart('headphone-1', 1)
  const order = await createOrder({
    address_id: 'address-1',
    shipping_method: 'regular',
    discount_code: null,
  })
  await payOrder(order.id, true)
  await loginDemo('seller')
  const pkg = order.packages.find((item) => item.seller_id === 'seller-ava')!
  return { order_id: order.id, package_id: pkg.id, status: 'cancelled' as const }
}

test('cancelling a paid package restores only its variants and only once', async () => {
  const cancel = await payAndSwitchToSeller()
  await updateSellerPackageStatus({ ...cancel, status: 'preparing' })
  expect(stock('tshirt-1')).toBe(8)
  expect(stock('tshirt-2')).toBe(5)
  await updateSellerPackageStatus(cancel)
  await expect(updateSellerPackageStatus(cancel)).rejects.toThrow('مجاز نیست')
  expect(stock('tshirt-1')).toBe(10)
  expect(stock('tshirt-2')).toBe(6)
  expect(stock('headphone-1')).toBe(4)
})

test('a failed cancellation rolls back stock and order changes before a retry', async () => {
  const cancel = await payAndSwitchToSeller()
  const before = { ...localStorage }
  const setItem = Storage.prototype.setItem
  const save = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key: string,
    value: string,
  ) {
    if (key === 'notifications') throw new Error('quota exceeded')
    setItem.call(this, key, value)
  })
  await expect(updateSellerPackageStatus(cancel)).rejects.toThrow('ذخیره انجام نشد')
  expect({ ...localStorage }).toEqual(before)
  save.mockRestore()
  await updateSellerPackageStatus(cancel)
  expect(stock('tshirt-1')).toBe(10)
})
