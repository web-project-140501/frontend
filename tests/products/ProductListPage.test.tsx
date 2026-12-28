import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('shows every product after opening the product list from the menu', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.click(screen.getByRole('link', { name: 'کالاها' }))

  expect(await screen.findByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
  const main = within(screen.getByRole('main'))
  expect(await main.findAllByRole('article')).toHaveLength(12)
})
