import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test } from 'vitest'
import { addToCart } from '@/features/cart/api/cartApi'
import { useCart } from '@/features/cart/api/useCart'
import { CartLink } from '@/features/cart/components/CartLink'
import { renderApp } from '../renderApp'

// Stands in for the button of the product page, which is not built yet.
function AddButton({ variantId }: { variantId: string }) {
  const cart = useCart()
  return <button onClick={() => cart.addToCart(variantId)}>{variantId}</button>
}

test('increases the cart count when products are added', async () => {
  const user = userEvent.setup()
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <CartLink />
        <AddButton variantId="mugs-1" />
        <AddButton variantId="charger-1" />
      </MemoryRouter>
    </QueryClientProvider>,
  )

  await user.click(screen.getByRole('button', { name: 'mugs-1' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'charger-1' }))
  expect(await screen.findByRole('link', { name: 'سبد خرید، ۲ کالا' })).toBeInTheDocument()
})

test('keeps the cart count after the app is reopened', async () => {
  await addToCart('mugs-1')
  const { unmount } = renderApp()

  await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })
  unmount()
  renderApp()

  expect(await screen.findByRole('link', { name: 'سبد خرید، ۱ کالا' })).toBeInTheDocument()
})

test('opens the product page from a card', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.click(await screen.findByRole('link', { name: 'هدفون بی‌سیم' }))

  expect(await screen.findByRole('heading', { name: 'جزئیات کالا' })).toBeInTheDocument()
})
