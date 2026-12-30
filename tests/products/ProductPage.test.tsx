import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as productsApi from '@/features/products/api/productsApi'
import { ApiError } from '@/shared/utils/ApiError'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

vi.mock('@/features/products/api/productsApi', { spy: true })

test('opens product details from a card and shows the seller, photo and description', async () => {
  const user = userEvent.setup()
  renderApp('/products')
  await user.click(await screen.findByRole('link', { name: 'هدفون بی‌سیم' }))

  expect(await screen.findByRole('heading', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
  expect(screen.getByText('دیجینو')).toBeInTheDocument()
  expect(screen.getByText('هدفون روگوشی با حذف نویز و ۴۰ ساعت شارژ.')).toBeInTheDocument()
})

test('updates price, discount and stock together when changing variants', async () => {
  const user = userEvent.setup()
  renderApp('/products/phone')
  expect(await screen.findByRole('radio', { name: 'مشکی، ۱۲۸ گیگابایت' })).toBeChecked()
  const offer = within(screen.getByRole('status', { name: 'قیمت و موجودی' }))
  expect(offer.getByText('۲۹٬۵۰۰٬۰۰۰')).toBeInTheDocument()
  expect(offer.getByText('۳۱٬۰۰۰٬۰۰۰')).toBeInTheDocument()
  expect(offer.getByText('۵٪')).toBeInTheDocument()
  expect(offer.getByText('۴ عدد موجود')).toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: 'مشکی، ۲۵۶ گیگابایت' }))
  expect(offer.getByText('۳۴٬۹۰۰٬۰۰۰')).toBeInTheDocument()
  expect(offer.getByText('۳۶٬۵۰۰٬۰۰۰')).toBeInTheDocument()
  expect(offer.getByText('۴٪')).toBeInTheDocument()
  expect(offer.getByText('۳ عدد موجود')).toBeInTheDocument()

  await user.keyboard('{ArrowDown}')
  expect(screen.getByRole('radio', { name: /آبی، ۲۵۶ گیگابایت/ })).toBeChecked()
  expect(offer.getByText('ناموجود')).toBeInTheDocument()
  expect(offer.queryByRole('deletion')).not.toBeInTheDocument()
  expect(offer.queryByText(/٪/)).not.toBeInTheDocument()
})

test('starts on the cheapest available variant even if the first one is cheaper', async () => {
  const [headphone] = testProducts
  const [black, white] = headphone.variants
  vi.mocked(productsApi.getProduct).mockResolvedValueOnce({
    ...headphone,
    variants: [{ ...black, stock: 0 }, white],
  })
  renderApp('/products/headphone')

  expect(await screen.findByRole('radio', { name: 'سفید' })).toBeChecked()
  expect(screen.getByText('۴٬۴۰۰٬۰۰۰')).toBeInTheDocument()
})

test('chooses the color and size separately and keeps the size in the new color', async () => {
  const user = userEvent.setup()
  const [headphone] = testProducts
  const [variant] = headphone.variants
  vi.mocked(productsApi.getProduct).mockResolvedValueOnce({
    ...headphone,
    variants: [
      { ...variant, id: '1', options: { color: 'مشکی', size: 'M' } },
      { ...variant, id: '2', options: { color: 'مشکی', size: 'L' } },
      { ...variant, id: '3', options: { color: 'سفید', size: 'L' }, stock: 0 },
    ],
  })
  renderApp('/products/headphone')

  expect(await screen.findByRole('group', { name: 'رنگ: مشکی' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: 'M' })).toBeChecked()
  await user.click(screen.getByRole('radio', { name: 'L' }))
  await user.click(screen.getByRole('radio', { name: 'سفید ناموجود' }))

  expect(screen.getByRole('group', { name: 'رنگ: سفید' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: /L/ })).toBeChecked()
  expect(screen.queryByRole('radio', { name: 'M' })).not.toBeInTheDocument()
})

test.each([
  ['mugs', '۱۲ عدد موجود'],
  ['coffee-maker', 'ناموجود'],
])('shows a single model without a selector for %s', async (id, stock) => {
  renderApp('/products/' + id)

  expect(await screen.findByText('استاندارد')).toBeInTheDocument()
  expect(screen.queryByRole('radio')).not.toBeInTheDocument()
  expect(screen.getByText(stock)).toBeInTheDocument()
})

test('shows unavailable instead of a price when a product has no variants', async () => {
  vi.mocked(productsApi.getProduct).mockResolvedValueOnce({ ...testProducts[0], variants: [] })
  renderApp('/products/headphone')

  expect(await screen.findByText('ناموجود')).toBeInTheDocument()
  expect(screen.queryByText('تومان')).not.toBeInTheDocument()
})

test('offers a way back to the list if the product is missing', async () => {
  const user = userEvent.setup()
  renderApp('/products/missing')

  expect(await screen.findByRole('heading', { name: 'کالا پیدا نشد' })).toBeInTheDocument()
  await user.click(screen.getByRole('link', { name: 'بازگشت به فهرست کالاها' }))
  expect(await screen.findByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
})

test('shows loading and lets the user retry a failed request', async () => {
  const user = userEvent.setup()
  vi.mocked(productsApi.getProduct).mockRejectedValueOnce(new ApiError('خطا در دریافت کالا'))
  renderApp('/products/phone')

  expect(screen.getByText('در حال بارگذاری')).toBeInTheDocument()
  await user.click(await screen.findByRole('button', { name: 'تلاش دوباره' }))
  expect(await screen.findByRole('heading', { name: 'گوشی هوشمند نوا' })).toBeInTheDocument()
})
