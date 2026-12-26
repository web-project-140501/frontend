import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('opens the product list when the user searches', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.type(screen.getByRole('searchbox', { name: 'جستجوی کالا' }), 'هدفون{Enter}')

  expect(await screen.findByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
})
