import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

test('customer submits a seller application and then sees pending status', async () => {
  const user = userEvent.setup()
  writeStorage('seller_applications', [])
  setCurrentUserId('customer-1')

  renderApp('/seller-application')

  await user.type(await screen.findByLabelText('نام فروشگاه'), 'فروشگاه نگار')
  await user.type(screen.getByLabelText('توضیحات فروشگاه'), 'فروش لوازم جانبی گوشی')
  await user.click(screen.getByRole('button', { name: 'ارسال درخواست' }))

  expect(await screen.findByText('درخواست شما در حال بررسی است')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'ارسال درخواست' })).not.toBeInTheDocument()
})

test('shows rejection reason and allows reapplying after rejection', async () => {
  setCurrentUserId('customer-1')
  writeStorage('seller_applications', [
    {
      id: 'app-old',
      user_id: 'customer-1',
      shop_name: 'گجت نگار',
      description: 'فروش لوازم جانبی',
      status: 'rejected',
      reason: 'اطلاعات فروشگاه کامل نبود',
      created_at: '2026-12-20T09:00:00Z',
    },
  ])

  renderApp('/seller-application')

  expect(await screen.findByText('درخواست قبلی شما رد شد')).toBeInTheDocument()
  expect(screen.getAllByText('اطلاعات فروشگاه کامل نبود').length).toBeGreaterThan(0)
  expect(screen.getByRole('button', { name: 'ارسال درخواست' })).toBeInTheDocument()
})
