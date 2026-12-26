import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as productsApi from '@/features/products/productsApi'
import { renderApp } from '../renderApp'

vi.mock('@/features/products/productsApi', { spy: true })

test('shows the main categories with a link to their products', async () => {
  renderApp()

  expect(await screen.findByRole('link', { name: 'صوتی' })).toHaveAttribute(
    'href',
    '/products?category=audio',
  )
})

test('shows an error and loads the products again on retry', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getProducts).mockRejectedValueOnce(new Error('offline'))
  renderApp()

  await user.click(await screen.findByRole('button', { name: 'تلاش دوباره' }))

  expect(await screen.findByRole('heading', { name: 'کالاهای تازه' })).toBeInTheDocument()
})
