import { beforeEach, expect, test } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { addToCart, setQuantity } from '@/features/cart/api/cartApi'
import { checkDiscountCode, getCheckout } from '@/features/checkout/api/checkoutApi'
import type { DiscountCode } from '@/shared/types/models'
import { writeStorage } from '@/shared/utils/storage'

const valid: DiscountCode = {
  id: 'valid',
  code: 'SAVE10',
  percent: 10,
  min_order_total: 5000000,
  usage_limit: 5,
  used_count: 0,
  expires_at: '2999-01-01T00:00:00Z',
  is_active: true,
}

// Two of headphone-2 cost 8,800,000, and one costs 4,400,000, below the minimum.
beforeEach(async () => {
  writeStorage('discount_codes', [
    valid,
    { ...valid, id: 'old', code: 'OLD', expires_at: '2020-01-01T00:00:00Z' },
    { ...valid, id: 'off', code: 'OFF', is_active: false },
    { ...valid, id: 'used', code: 'USED', used_count: 5 },
    { ...valid, id: 'big', code: 'BIG', min_order_total: 90000000 },
  ])
  await loginDemo('customer')
  await addToCart('headphone-2', 2)
})

const getWithCode = (discount_code: string | null) =>
  getCheckout({ address_id: null, shipping_method: 'regular', discount_code })

test('accepts a code typed with small letters, spaces and Persian digits', async () => {
  expect(await checkDiscountCode(' save۱۰ ')).toBe('SAVE10')

  expect(await getWithCode('SAVE10')).toMatchObject({
    discount_problem: null,
    totals: { discount_total: 880000, total: 7920000 },
  })
  expect((await getWithCode(null)).totals.discount_total).toBe(0)
})

test.each([
  ['', /وارد کنید/],
  ['NOPE', /وجود ندارد/],
  ['OLD', /مهلت/],
  ['OFF', /غیرفعال/],
  ['USED', /ظرفیت/],
  ['BIG', /۹۰٬۰۰۰٬۰۰۰ تومان به بالا/],
])('refuses the code "%s" with its reason', async (code, reason) => {
  await expect(checkDiscountCode(code)).rejects.toThrow(reason)
})

test('stops the discount while the cart is below the minimum', async () => {
  await setQuantity('headphone-2', 1)
  const small = await getWithCode('SAVE10')
  expect(small.totals).toMatchObject({ discount_total: 0, total: 4400000 })
  expect(small.discount_problem).toMatch(/۵٬۰۰۰٬۰۰۰/)

  await setQuantity('headphone-2', 2)
  expect(await getWithCode('SAVE10')).toMatchObject({
    totals: { discount_total: 880000 },
    discount_problem: null,
  })
})
