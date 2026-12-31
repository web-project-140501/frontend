import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import { renderApp } from '../renderApp'

test.each(['-۳', '۱٫۵', '۲.۵', '2x', '۷۷', '۰'])(
  'keeps the saved quantity when the draft is %s',
  async (text) => {
    const user = userEvent.setup()
    await addToCart('headphone-1', 2)
    renderApp('/cart')
    const input = await screen.findByRole('spinbutton')
    await user.clear(input)
    await user.type(input, text)
    await user.tab()
    expect(input).toBeInvalid()
    expect((await getCart())[0].quantity).toBe(2)
    expect(screen.getByRole('button', { name: 'ادامهٔ خرید' })).toBeDisabled()
    await user.clear(input)
    await user.type(input, '۳{Enter}')
    await screen.findByRole('link', { name: 'سبد خرید، ۳ کالا' })
    expect(input).toBeValid()
    expect(screen.getByRole('link', { name: 'ادامهٔ خرید' })).toBeInTheDocument()
  },
)

test('preview rejects a signed quantity without changing the cart', async () => {
  const user = userEvent.setup()
  await addToCart('headphone-1')
  renderApp('/')
  await user.hover(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' }))
  const input = await screen.findByRole('spinbutton')
  await user.clear(input)
  await user.type(input, '-۴{Enter}')
  expect(input).toBeInvalid()
  expect((await getCart())[0].quantity).toBe(1)
})

test('arrows and step buttons change the typed number before leaving the field', async () => {
  const user = userEvent.setup()
  await addToCart('headphone-1')
  renderApp('/cart')
  const input = await screen.findByRole('spinbutton')
  await user.clear(input)
  await user.type(input, '۴{ArrowUp}')
  await screen.findByRole('link', { name: 'سبد خرید، ۵ کالا' })
  await user.clear(input)
  await user.type(input, '۳')
  await user.click(screen.getByRole('button', { name: 'کاهش تعداد' }))
  await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })
  expect((await getCart())[0].quantity).toBe(2)
})
