import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { addToCart, getCart } from '@/features/cart/api/cartApi'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

test('blocks invalid typed quantities instead of silently adding a different quantity', async () => {
  const user = userEvent.setup()
  renderApp('/products/headphone')
  const quantity = await screen.findByRole('spinbutton', { name: 'تعداد' })
  const buy = screen.getByRole('button', { name: 'افزودن به سبد خرید' })
  for (const draft of ['', '۰', '۹۹', '-۲', '۱٫۵']) {
    await user.clear(quantity)
    if (draft) await user.type(quantity, draft)
    expect(buy).toBeDisabled()
    await user.tab()
    expect(quantity).toBeInvalid()
    expect(quantity).toHaveAccessibleDescription(/۱ تا ۵/)
    expect(buy).toBeDisabled()
  }
  expect(await getCart()).toEqual([])
  await user.clear(quantity)
  await user.type(quantity, '۳')
  expect(quantity).toBeValid()
  await user.click(buy)
  await screen.findByRole('link', { name: 'سبد خرید، ۳ کالا' })
  expect(await getCart()).toMatchObject([{ variant_id: 'headphone-1', quantity: 3 }])
})

test('adds the selected model and quantity, then limits further additions to the remaining stock', async () => {
  const user = userEvent.setup()
  renderApp('/products/phone')
  await user.click(await screen.findByRole('radio', { name: 'مشکی، ۲۵۶ گیگابایت' }))
  await user.click(screen.getByRole('button', { name: 'افزایش تعداد' }))
  await user.click(screen.getByRole('button', { name: 'افزودن به سبد خرید' }))
  await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })
  expect(await getCart()).toMatchObject([{ variant_id: 'phone-2', quantity: 2 }])
  expect(screen.getByRole('button', { name: 'افزایش تعداد' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'افزودن به سبد خرید' }))
  expect(await screen.findByRole('button', { name: 'حداکثر موجودی در سبد' })).toBeDisabled()
  await user.click(screen.getByRole('radio', { name: /آبی/ }))
  expect(screen.getByRole('button', { name: 'افزودن به سبد خرید' })).toBeDisabled()
  expect(await getCart()).toMatchObject([{ variant_id: 'phone-2', quantity: 3 }])
})

test('accounts for previous cart items and resets the quantity when switching models', async () => {
  const user = userEvent.setup()
  await addToCart('headphone-2', 1)
  renderApp('/products/headphone')
  await user.click(await screen.findByRole('button', { name: 'افزایش تعداد' }))
  await user.click(screen.getByRole('radio', { name: 'سفید' }))
  expect(screen.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '1')
  expect(screen.getByRole('spinbutton')).toHaveAttribute('aria-valuemax', '1')
})

test('does not allow purchasing a sold-out product', async () => {
  renderApp('/products/coffee-maker')
  expect(await screen.findByRole('button', { name: 'افزودن به سبد خرید' })).toBeDisabled()
  expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument()
})

test('warns and refreshes availability when stock drops after opening the page', async () => {
  const user = userEvent.setup()
  renderApp('/products/headphone')
  await user.click(await screen.findByRole('button', { name: 'افزایش تعداد' }))
  const product = testProducts[0]
  writeStorage('products', [
    { ...product, variants: product.variants.map((variant) => ({ ...variant, stock: 1 })) },
  ])
  await user.click(screen.getByRole('button', { name: 'افزودن به سبد خرید' }))

  expect(await screen.findByText(/موجودی کالا تغییر کرد/)).toBeInTheDocument()
  expect(await getCart()).toMatchObject([{ variant_id: 'headphone-1', quantity: 1 }])
  expect(await screen.findByRole('button', { name: 'حداکثر موجودی در سبد' })).toBeDisabled()
})
