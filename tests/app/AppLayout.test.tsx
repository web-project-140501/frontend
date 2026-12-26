import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('opens the cart page from the navbar', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.click(screen.getByRole('link', { name: 'سبد خرید' }))

  expect(
    await screen.findByRole('heading', { name: 'سبد خرید' }),
  ).toBeInTheDocument()
})
