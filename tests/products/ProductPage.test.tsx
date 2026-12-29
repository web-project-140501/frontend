import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import * as productsApi from '@/features/products/api/productsApi'
import { ApiError } from '@/shared/utils/ApiError'
import { renderApp } from '../renderApp'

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
