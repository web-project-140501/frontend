import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as productsApi from '@/features/products/api/productsApi'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

vi.mock('@/features/products/api/productsApi', { spy: true })

test('an empty store is different from a search with no matches', async () => {
  writeStorage('products', [])
  renderApp('/products')
  await screen.findByRole('heading', { name: 'هنوز کالایی نیست' })
  expect(screen.queryByRole('button', { name: 'نمایش همهٔ کالاها' })).not.toBeInTheDocument()
})

test('retrying a failed search keeps the current filters', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getProducts).mockRejectedValueOnce(new Error('offline'))
  renderApp('/products?q=هدفون&category=audio')
  await user.click(await screen.findByRole('button', { name: 'تلاش دوباره' }))
  expect(await screen.findAllByRole('article')).toHaveLength(1)
  expect(screen.getByRole('link', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
})

test('a category failure does not hide products and can be retried', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getCategories).mockRejectedValueOnce(new Error('offline'))
  renderApp('/products')
  const retry = await screen.findByRole('button', { name: 'تلاش دوباره' })
  expect(await screen.findAllByRole('article')).toHaveLength(10)
  await user.click(retry)
  expect(await screen.findByLabelText('همهٔ دسته‌ها')).toBeChecked()
})
