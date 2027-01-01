import { screen, within } from '@testing-library/react'
import { beforeEach, expect, test } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { renderApp } from '../renderApp'

beforeEach(async () => {
  await loginDemo('seller')
})

test('seller overview shows sales summary, chart, and only this seller low-stock alerts', async () => {
  renderApp('/seller')

  expect(await screen.findByRole('heading', { name: 'پنل فروشنده' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'گزارش فروش' })).toBeInTheDocument()

  const salesCard = screen.getByText('فروش کالاها').closest('article')!
  expect(within(salesCard).getByText('۱٬۰۷۹٬۰۰۰')).toBeInTheDocument()
  expect(within(salesCard).getByText('۹۰٬۰۰۰')).toBeInTheDocument()

  expect(screen.getByRole('table', { name: 'روند فروش روزانه' })).toBeInTheDocument()

  expect(screen.getByText('قهوه‌ساز خانگی')).toBeInTheDocument()
  expect(screen.getByText('چراغ مطالعهٔ رومیزی با نور قابل تنظیم')).toBeInTheDocument()
  expect(screen.queryByText('هدفون بی‌سیم')).not.toBeInTheDocument()

  expect(
    screen.getByRole('link', { name: 'ویرایش موجودی قهوه‌ساز خانگی - استاندارد' }),
  ).toHaveAttribute('href', '/seller/products/coffee-maker')
})
