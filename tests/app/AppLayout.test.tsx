import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { expect, test, vi } from 'vitest'
import { routes } from '@/app/routes'

window.scrollTo = vi.fn()

test('opens the cart page from the main menu', async () => {
  const user = userEvent.setup()
  render(<RouterProvider router={createMemoryRouter(routes)} />)

  await user.click(screen.getByRole('link', { name: 'سبد خرید' }))

  expect(
    await screen.findByRole('heading', { name: 'سبد خرید' }),
  ).toBeInTheDocument()
})
