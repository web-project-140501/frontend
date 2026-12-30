import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

afterEach(() => vi.restoreAllMocks())

test.each(['cart-customer-1', 'cart-guest'])(
  'keeps both carts on a failed write to %s and transfers once on the next login',
  async (blockedKey) => {
    const user = userEvent.setup()
    writeStorage('cart-customer-1', [{ variant_id: 'headphone-1', quantity: 1 }])
    await addToCart('headphone-1', 2)
    await addToCart('lamp-1')
    const save = Storage.prototype.setItem
    const storage = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key,
      value,
    ) {
      if (key === blockedKey) throw new DOMException('Full', 'QuotaExceededError')
      save.call(this, key, value)
    })
    renderApp('/login')
    await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('سبد مهمان منتقل نشد')
    expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
    expect(await getCart()).toMatchObject([{ variant_id: 'headphone-1', quantity: 1 }])
    storage.mockRestore()
    await user.click(screen.getByRole('link', { name: 'حساب من' }))
    await user.click(await screen.findByRole('button', { name: 'خروج' }))
    await screen.findByRole('link', { name: 'سبد خرید، ۳ کالا' })
    await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))
    await screen.findByRole('link', { name: 'سبد خرید، ۴ کالا' })
    expect(await getCart()).toMatchObject([
      { variant_id: 'headphone-1', quantity: 3 },
      { variant_id: 'lamp-1', quantity: 1 },
    ])
    expect(localStorage.getItem('cart-guest')).toBe('[]')
  },
)

async function loginAsCustomer(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('link', { name: 'ورود' }))
  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))
  await screen.findByRole('link', { name: 'حساب من' })
}

test('moves the guest cart to the customer after login and empties it for guests', async () => {
  const user = userEvent.setup()
  await addToCart('lamp-1')
  renderApp()

  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await loginAsCustomer(user)
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'حساب من' }))
  await user.click(await screen.findByRole('button', { name: 'خروج' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید' })).toBeInTheDocument()
})

test('does not go over the stock when both carts have the same product', async () => {
  const user = userEvent.setup()
  localStorage.setItem('cart-customer-1', '[{"variant_id":"lamp-1","quantity":2}]')
  await addToCart('lamp-1')
  renderApp()

  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await loginAsCustomer(user)

  expect(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
})
