import { beforeEach, expect, test, vi } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import { createOrder, payOrder, checkDiscountCode } from '@/features/checkout/api/checkoutApi'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const discount = {
  id: 'one',
  code: 'ONCE',
  percent: 10,
  used_count: 0,
  usage_limit: 1,
  min_order_total: 0,
  expires_at: '2999-01-01T00:00:00Z',
  is_active: true,
}
const choices = {
  address_id: 'address-1',
  shipping_method: 'regular',
  discount_code: 'ONCE',
} as const
const used = () => readStorage('discount_codes', [discount])[0].used_count

beforeEach(async () => {
  await loginDemo('customer')
  await addToCart('headphone-2')
  writeStorage('discount_codes', [discount])
})

test('only a successful payment consumes the last use of a discount', async () => {
  const order = await createOrder(choices)
  await payOrder(order.id, false)
  expect(used()).toBe(0)
  await payOrder(order.id, true)
  expect(used()).toBe(1)
  await expect(payOrder(order.id, true)).rejects.toThrow(/قبلاً/)
  await addToCart('headphone-2')
  await expect(checkDiscountCode('once')).rejects.toThrow(/ظرفیت/)
  expect(used()).toBe(1)
})

test.each([{ used_count: 1 }, { is_active: false }, { percent: 20 }])(
  'rechecks changed codes at payment: %o',
  async (change) => {
    const order = await createOrder(choices)
    writeStorage('discount_codes', [{ ...discount, ...change }])
    await expect(payOrder(order.id, true)).rejects.toThrow(/ظرفیت|غیرفعال|مبلغ تخفیف/)
    expect(await getCart()).toHaveLength(1)
  },
)

test('rolls back the whole payment when the code cannot be saved', async () => {
  const order = await createOrder(choices)
  const before = { ...localStorage }
  const save = Storage.prototype.setItem
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    if (key === 'discount_codes') throw new DOMException('Full', 'QuotaExceededError')
    save.call(this, key, value)
  })
  try {
    await expect(payOrder(order.id, true)).rejects.toThrow(/ذخیره/)
    expect({ ...localStorage }).toEqual(before)
  } finally {
    spy.mockRestore()
  }
})
