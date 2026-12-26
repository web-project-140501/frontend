import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('increases the cart count when products are added', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'افزودن به سبد: ماوس بی‌سیم' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'افزودن به سبد: شارژر دیواری ۶۵ وات' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
})

test('keeps the cart count after the app is reopened', async () => {
  const user = userEvent.setup()
  const { unmount } = renderApp()

  await user.click(await screen.findByRole('button', { name: 'افزودن به سبد: ماوس بی‌سیم' }))
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  unmount()
  renderApp()

  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
})

test('stops adding a product when its stock is reached', async () => {
  const user = userEvent.setup()
  renderApp()
  const title = 'پایهٔ تاشوی لپ‌تاپ برای میز کار و سفر'

  await user.click(await screen.findByRole('button', { name: `افزودن به سبد: ${title}` }))
  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  await user.click(screen.getByRole('button', { name: `افزودن به سبد: ${title}` }))

  expect(await screen.findByRole('button', { name: `حداکثر موجودی: ${title}` })).toBeDisabled()
  expect(screen.getByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
})

test('does not allow adding an unavailable product', async () => {
  renderApp()

  expect(
    await screen.findByRole('button', { name: 'افزودن به سبد: کیبورد مکانیکی' }),
  ).toBeDisabled()
})

test('opens the product page when a product has several variants', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('link', { name: 'انتخاب مدل: هدفون بی‌سیم' }))

  expect(await screen.findByRole('heading', { name: 'جزئیات کالا' })).toBeInTheDocument()
})
