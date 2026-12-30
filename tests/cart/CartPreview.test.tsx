import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { addToCart } from '@/features/cart/api/cartApi'
import { renderApp } from '../renderApp'

const name = 'پیش‌نمایش سبد خرید'

test('shows the cart under the header on hover, and closes after the mouse leaves', async () => {
  const user = userEvent.setup()
  await addToCart('headphone-1', 2)
  renderApp()
  await user.hover(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' }))
  const preview = await screen.findByRole('region', { name })
  expect(within(preview).getByRole('link', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()

  await user.hover(within(preview).getByText('۲ کالا در سبد'))
  expect(preview).toBeInTheDocument()
  await user.unhover(preview)
  await waitFor(() => expect(preview).not.toBeInTheDocument())
})

test('closes with Escape and does not open on the cart page', async () => {
  const user = userEvent.setup()
  await addToCart('headphone-1')
  renderApp()
  await user.hover(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' }))
  const preview = await screen.findByRole('region', { name })
  await user.keyboard('{Escape}')
  expect(preview).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'سبد خرید، ۱ کالا' }))
  await screen.findByRole('heading', { name: 'سبد خرید ۱ کالا' })
  expect(screen.queryByRole('region', { name })).not.toBeInTheDocument()
})

test('changes and removes an item inside the preview', async () => {
  const user = userEvent.setup()
  await addToCart('headphone-1')
  await addToCart('lamp-1')
  renderApp()
  await user.hover(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' }))
  const preview = within(await screen.findByRole('region', { name }))

  await user.click(preview.getAllByRole('button', { name: 'افزایش تعداد' })[0])
  expect(await preview.findByText('۳ کالا در سبد')).toBeInTheDocument()

  await user.click(preview.getByRole('button', { name: /^حذف چراغ/ }))
  await user.keyboard('{Escape}')
  expect(screen.getByRole('region', { name })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'حذف' }))
  expect(await preview.findByText('۲ کالا در سبد')).toBeInTheDocument()
  expect(preview.queryByRole('link', { name: /چراغ/ })).not.toBeInTheDocument()
})
