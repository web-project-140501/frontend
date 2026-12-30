import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as productsApi from '@/features/products/api/productsApi'
import { writeStorage } from '@/shared/utils/storage'
import { testProducts } from '../testProducts'
import { renderApp } from '../renderApp'

vi.mock('@/features/products/api/productsApi', { spy: true })

test('follows a link to new arrivals once the section has loaded', async () => {
  const original = Element.prototype.scrollIntoView
  const scroll = vi.fn()
  Element.prototype.scrollIntoView = scroll
  try {
    renderApp('/#new')
    const latest = await screen.findByRole('region', { name: 'کالاهای تازه' })
    await waitFor(() => expect(scroll.mock.contexts).toContain(latest))
  } finally {
    Element.prototype.scrollIntoView = original
  }
})

test('shows an error and loads the products again on retry', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getProducts).mockRejectedValueOnce(new Error('offline'))
  renderApp()

  const retry = await screen.findByRole('button', { name: 'تلاش دوباره' })
  expect(await screen.findByRole('region', { name: 'کالاهای تازه' })).toBeInTheDocument()
  await user.click(retry)

  const suggestions = await screen.findByRole('region', { name: 'پیشنهاد بلوما' })
  expect(await within(suggestions).findByRole('link', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'کالاهای تازه' })).toBeInTheDocument()
})

test('keeps the shop visible if only categories fail and can retry them', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getCategories).mockRejectedValueOnce(new Error('offline'))
  renderApp()
  const retry = await screen.findByRole('button', { name: 'تلاش دوباره' })
  expect(await screen.findByRole('region', { name: 'کالاهای تازه' })).toBeInTheDocument()
  await user.click(retry)
  expect(await screen.findByRole('link', { name: 'صوتی' })).toBeInTheDocument()
})

test('shows suggestions, main categories and the newest products in date order', async () => {
  renderApp()
  const suggestions = await screen.findByRole('region', { name: 'پیشنهاد بلوما' })
  expect(within(suggestions).getByRole('link', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
  const categories = screen.getByRole('navigation', { name: 'دسته‌بندی کالاها' })
  expect(within(categories).getAllByRole('link')).toHaveLength(4)
  const latest = screen.getByRole('region', { name: 'کالاهای تازه' })
  expect(within(latest).getAllByRole('link')[0]).toHaveAttribute('href', '/products/lamp')
})

test('opens only the selected collection and can return to all sections', async () => {
  const user = userEvent.setup()
  renderApp()
  await user.click(await screen.findByRole('link', { name: 'صوتی' }))
  const group = await screen.findByRole('region', { name: 'صوتی' })
  expect(within(group).getByRole('link', { name: 'اسپیکر قابل حمل' })).toBeInTheDocument()
  expect(within(group).queryByRole('link', { name: 'گوشی هوشمند نوا' })).not.toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'بازگشت به ویترین' }))
  expect(await screen.findByRole('heading', { name: 'پیشنهاد بلوما' })).toBeInTheDocument()
})

test('a product created by a seller appears first among new arrivals', async () => {
  const product = {
    ...testProducts[0],
    id: 'just-added',
    title: 'محصول جدید فروشنده',
    created_at: '2027-01-01T00:00:00Z',
  }
  writeStorage('products', [...testProducts, product])
  renderApp()
  const latest = await screen.findByRole('region', { name: 'کالاهای تازه' })
  expect(within(latest).getAllByRole('link')[0]).toHaveAccessibleName(product.title)
})

test('keeps a way out of an empty category', async () => {
  writeStorage('categories', [{ id: 'empty', name: 'نوشت‌افزار' }])
  renderApp('/?category=empty')
  expect(await screen.findByText('هنوز کالایی در این دسته نیست.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'بازگشت به ویترین' })).toBeInTheDocument()
})

test('restores expanded categories and starts other categories on the first page', async () => {
  const user = userEvent.setup()
  const products = testProducts.slice(0, 10)
  writeStorage('products', [
    ...products.map((item) => ({ ...item, category_id: 'audio' })),
    ...products.map((item) => ({ ...item, id: 'home-' + item.id, category_id: 'home' })),
  ])
  renderApp('/?category=audio&page=2')
  const audio = await screen.findByRole('region', { name: 'صوتی' })
  expect(await within(audio).findAllByRole('article')).toHaveLength(10)
  await user.click(screen.getByRole('link', { name: 'لوازم خانه' }))
  const home = await screen.findByRole('region', { name: 'لوازم خانه' })
  expect(await within(home).findAllByRole('article')).toHaveLength(8)
  await user.click(within(home).getByRole('button', { name: 'کالاهای بیشتر' }))
  await waitFor(() => expect(within(home).getAllByRole('article')).toHaveLength(10))
})

test('shows an empty shop when there are no products', async () => {
  writeStorage('products', [])
  renderApp()
  expect(await screen.findByText('هنوز کالایی نیست')).toBeInTheDocument()
})

test('keeps the shop usable when a listing has no variants or pictures', async () => {
  const product = { ...testProducts[0], variants: [], images: [] }
  writeStorage('products', [product])
  renderApp()
  const latest = await screen.findByRole('region', { name: 'کالاهای تازه' })
  expect(within(latest).getByText('ناموجود')).toBeInTheDocument()
  expect(latest.querySelector('img')).toHaveAttribute('src', '/product-placeholder.svg')
  const sales = screen.getByRole('region', { name: 'تخفیف‌دارها' })
  expect(within(sales).queryByRole('article')).not.toBeInTheDocument()
})
