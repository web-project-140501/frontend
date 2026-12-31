import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { addToCart, getCart, setQuantity } from '@/features/cart/api/cartApi'
import { createOrder, payOrder } from '@/features/checkout/api/checkoutApi'
import { findVariant } from '@/features/products/api/productsApi'
import { mockAddresses } from '@/shared/mock/users'
import type { Order } from '@/shared/types/models'
import { readStorage, writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

const choices = {
  address_id: 'address-1',
  shipping_method: 'regular',
  discount_code: null,
} as const

const readOrders = () => readStorage<Order[]>('orders', [])

// Digino: 8,800,000. Ava: 390,000.
beforeEach(async () => {
  await loginDemo('customer')
  await addToCart('headphone-2', 2)
  await addToCart('tshirt-1')
})

test('goes through the steps and makes one order with a package for each seller', async () => {
  const user = userEvent.setup()
  writeStorage('discount_codes', [
    {
      id: 'valid',
      code: 'SAVE10',
      percent: 10,
      min_order_total: 0,
      usage_limit: 5,
      used_count: 0,
      expires_at: '2999-01-01T00:00:00Z',
      is_active: true,
    },
  ])
  renderApp('/cart')
  await user.click(await screen.findByRole('link', { name: 'ادامهٔ خرید' }))

  expect(await screen.findByRole('heading', { name: 'نشانی و ارسال' })).toBeInTheDocument()
  expect(await screen.findByRole('button', { name: /خانه.*نگار صالحی/ })).toBeInTheDocument()
  const summary = within(screen.getByRole('region', { name: 'خلاصهٔ سفارش' }))
  await user.click(screen.getByRole('radio', { name: /پست پیشتاز/ }))
  expect(await summary.findByText('۹٬۳۷۰٬۰۰۰')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'ادامه به پرداخت' }))

  await waitFor(() => expect(screen.getByRole('heading', { name: 'پرداخت' })).toHaveFocus())
  expect(screen.getByRole('radio', { name: 'پرداخت آنلاین' })).toBeChecked()
  expect(screen.queryByRole('radio', { name: /پست پیشتاز/ })).not.toBeInTheDocument()
  const field = screen.getByRole('textbox', { name: 'کد تخفیف' })
  await user.type(field, 'nope{Enter}')
  expect(await screen.findByText('این کد تخفیف وجود ندارد.')).toBeInTheDocument()
  await user.clear(field)
  await user.type(field, 'save10{Enter}')
  expect(await summary.findByText('۸٬۴۵۱٬۰۰۰')).toBeInTheDocument()
  expect(readOrders()).toHaveLength(0)

  await user.click(screen.getByRole('button', { name: 'پرداخت' }))
  expect(await screen.findByRole('heading', { name: 'پایان خرید' })).toBeInTheDocument()

  const order = readOrders().at(-1)
  expect(order).toMatchObject({
    number: '10002',
    payment_status: 'paid',
    discount_code: 'SAVE10',
    discount_total: 919000,
    shipping_total: 180000,
    total: 8451000,
  })
  expect(order?.packages.map(({ seller_name }) => seller_name)).toEqual(['دیجینو', 'فروشگاه آوا'])
  expect(findVariant('headphone-2')?.variant.stock).toBe(0)
  expect(await getCart()).toEqual([])
})

test('keeps the cart after a failed payment and pays the same order again', async () => {
  const user = userEvent.setup()
  renderApp('/checkout')
  await user.click(await screen.findByRole('button', { name: 'ادامه به پرداخت' }))
  await user.click(await screen.findByRole('radio', { name: 'پرداخت ناموفق' }))
  await user.click(screen.getByRole('button', { name: 'پرداخت' }))

  expect(await screen.findByText('پرداخت انجام نشد')).toBeInTheDocument()
  expect(findVariant('headphone-2')?.variant.stock).toBe(2)
  expect(await getCart()).toHaveLength(2)

  await user.click(screen.getByRole('radio', { name: 'پرداخت موفق' }))
  await user.click(screen.getByRole('button', { name: 'پرداخت دوباره' }))
  expect(await screen.findByRole('heading', { name: 'پایان خرید' })).toBeInTheDocument()
  expect(readOrders().map(({ payment_status }) => payment_status)).toEqual(['paid', 'paid'])
})

test('makes a new order when the shipping changed after a failed payment', async () => {
  const user = userEvent.setup()
  renderApp('/checkout')
  await user.click(await screen.findByRole('button', { name: 'ادامه به پرداخت' }))
  await user.click(await screen.findByRole('radio', { name: 'پرداخت ناموفق' }))
  await user.click(screen.getByRole('button', { name: 'پرداخت' }))
  await screen.findByText('پرداخت انجام نشد')

  await user.click(screen.getByRole('link', { name: 'نشانی و ارسال' }))
  await user.click(await screen.findByRole('radio', { name: /پست پیشتاز/ }))
  await user.click(screen.getByRole('button', { name: 'ادامه به پرداخت' }))
  await screen.findByRole('radio', { name: 'پرداخت ناموفق' })
  expect(screen.queryByText('پرداخت انجام نشد')).not.toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: 'پرداخت موفق' }))
  await user.click(screen.getByRole('button', { name: 'پرداخت' }))
  await screen.findByRole('heading', { name: 'پایان خرید' })
  expect(readOrders().map((order) => [order.payment_status, order.shipping_total])).toEqual([
    ['paid', 150000],
    ['failed', 60000],
    ['paid', 180000],
  ])
})

test('asks a user without an address for one, in a popup', async () => {
  const user = userEvent.setup()
  writeStorage('addresses', [])
  renderApp('/checkout')

  await user.click(await screen.findByRole('button', { name: 'ادامه به پرداخت' }))
  const form = within(await screen.findByRole('form', { name: 'نشانی تازه' }))
  await user.type(form.getByLabelText('نام نشانی، مثل خانه'), 'محل کار')
  await user.type(form.getByLabelText('نام گیرنده'), 'نگار')
  await user.type(form.getByLabelText('موبایل گیرنده'), '۰۹۱۲')
  await user.type(form.getByLabelText('کد پستی'), '۱۲۳۴۵۶۷۸۹۰')
  await user.type(form.getByLabelText('استان'), 'فارس')
  await user.type(form.getByLabelText('شهر'), 'شیراز')
  await user.type(form.getByLabelText('خیابان، کوچه، پلاک و واحد'), 'کوچهٔ دوم')
  await user.click(screen.getByRole('button', { name: 'ذخیره و انتخاب' }))
  const phone = form.getByLabelText('موبایل گیرنده')
  await waitFor(() => expect(phone).toHaveFocus())
  expect(phone).toBeInvalid()

  await user.clear(phone)
  await user.type(phone, '۰۹۱۲۰۰۰۰۰۰۰')
  await user.click(screen.getByRole('button', { name: 'ذخیره و انتخاب' }))
  expect(await screen.findByRole('button', { name: /محل کار.*شیراز/ })).toBeInTheDocument()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  await waitFor(() =>
    expect(readStorage('addresses', [])).toEqual([
      expect.objectContaining({ phone: '09120000000', postal_code: '1234567890' }),
    ]),
  )
})

test('chooses another address from the popup', async () => {
  const user = userEvent.setup()
  const work = { ...mockAddresses[0], id: 'address-2', title: 'محل کار', city: 'شیراز' }
  writeStorage('addresses', [mockAddresses[0], work])
  renderApp('/checkout')
  await user.click(await screen.findByRole('button', { name: /خانه/ }))

  const popup = within(screen.getByRole('dialog', { name: 'انتخاب نشانی' }))
  await user.click(popup.getByRole('button', { name: 'افزودن نشانی' }))
  await user.click(screen.getByRole('button', { name: 'بازگشت به فهرست' }))
  await user.click(await screen.findByRole('button', { name: /محل کار/ }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(await screen.findByRole('button', { name: /محل کار.*شیراز/ })).toBeInTheDocument()
})

test('starts again after a refresh, because nothing is saved before the payment', async () => {
  renderApp('/checkout?step=payment')

  expect(await screen.findByRole('heading', { name: 'نشانی و ارسال' })).toBeInTheDocument()
  expect(readOrders()).toHaveLength(0)
})

test('does not open for an empty cart', async () => {
  localStorage.removeItem('cart-customer-1')
  renderApp('/checkout')

  expect(await screen.findByRole('link', { name: 'دیدن سبد' })).toBeInTheDocument()
})

test('does not take money when the stock ran out after the order', async () => {
  await setQuantity('headphone-2', 1)
  const first = await createOrder(choices)
  const second = await createOrder(choices)
  expect(second.number).not.toBe(first.number)

  await payOrder(first.id, true)
  await expect(payOrder(first.id, true)).rejects.toThrow(/قبلاً پرداخت شده/)
  await addToCart('headphone-2')
  const third = await createOrder(choices)
  await payOrder(third.id, true)
  await expect(payOrder(second.id, true)).rejects.toThrow(/دیگر کافی نیست/)
  expect(findVariant('headphone-2')?.variant.stock).toBe(0)
})

test('uses the new basket when a quantity changes in the preview after a failed payment', async () => {
  const user = userEvent.setup()
  renderApp('/checkout')
  await user.click(await screen.findByRole('button', { name: 'ادامه به پرداخت' }))
  await user.click(await screen.findByRole('radio', { name: 'پرداخت ناموفق' }))
  await user.click(screen.getByRole('button', { name: 'پرداخت' }))
  await screen.findByText('پرداخت انجام نشد')

  await user.hover(screen.getByRole('link', { name: /سبد خرید،/ }))
  const preview = within(await screen.findByRole('region', { name: 'پیش‌نمایش سبد خرید' }))
  await user.click(preview.getByRole('button', { name: 'کاهش تعداد' }))
  await screen.findByText('۴٬۸۵۰٬۰۰۰')
  expect(screen.queryByText('پرداخت دوباره')).not.toBeInTheDocument()
  await user.click(screen.getByRole('radio', { name: 'پرداخت موفق' }))
  await user.click(screen.getByRole('button', { name: 'پرداخت' }))
  await screen.findByRole('heading', { name: 'پایان خرید' })
  expect(readOrders().at(-1)).toMatchObject({ payment_status: 'paid', total: 4850000 })
  expect(findVariant('headphone-2')?.variant.stock).toBe(1)
  expect(await getCart()).toEqual([])
})

test('does not charge an old order or discard items added after it was created', async () => {
  const order = await createOrder(choices)
  await setQuantity('headphone-2', 1)
  await expect(payOrder(order.id, true)).rejects.toThrow(/سبد/)
  expect(await getCart()).toHaveLength(2)
  expect(findVariant('headphone-2')?.variant.stock).toBe(2)
})
