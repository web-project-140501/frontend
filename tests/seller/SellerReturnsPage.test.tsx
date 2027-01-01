import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { login, loginDemo } from '@/features/auth/api/authApi'
import { renderApp } from '../renderApp'

test('seller views return status and timeline details for their own products', async () => {
  const user = userEvent.setup()
  await loginDemo('seller')
  renderApp('/seller/returns')

  expect(await screen.findByRole('heading', { name: 'مرجوعی‌های فروشگاه' })).toBeInTheDocument()
  expect(screen.getByText('ماگ حرارتی لاکی با گرمکن برقی')).toBeInTheDocument()
  expect(screen.getByText('کالا معیوب است')).toBeInTheDocument()
  expect(screen.getByText('ثبت شده', { selector: 'span' })).toBeInTheDocument()

  await user.click(
    screen.getByRole('button', { name: 'مشاهده مرجوعی ماگ حرارتی لاکی با گرمکن برقی سفارش ۱۰۰۰۱' }),
  )
  const dialog = await screen.findByRole('dialog')
  expect(within(dialog).getByText('بدنهٔ ماگ ترک دارد.')).toBeInTheDocument()
  expect(within(dialog).getByText('نگار صالحی — درخواست بازگشت ثبت شد.')).toBeInTheDocument()
})

test('other seller does not see unrelated return requests', async () => {
  await login({ email: 'seller2@example.com', password: 'demo1234' })
  renderApp('/seller/returns')

  expect(await screen.findByText('درخواست مرجوعی پیدا نشد')).toBeInTheDocument()
  expect(screen.queryByText('ماگ حرارتی لاکی با گرمکن برقی')).not.toBeInTheDocument()
})
