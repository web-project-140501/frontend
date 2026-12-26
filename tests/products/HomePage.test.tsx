import { screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('shows the main categories with a link to their products', async () => {
  renderApp()

  expect(await screen.findByRole('link', { name: 'صوتی' })).toHaveAttribute(
    'href',
    '/products?category=audio',
  )
})
