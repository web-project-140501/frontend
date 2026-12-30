import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { AdminReasonDialog } from '@/features/admin/components/AdminReasonDialog'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

test('shows recorded admin events in the history table', async () => {
  setCurrentUserId('admin-1')
  writeStorage('admin_events', [
    {
      id: 'event-test-1',
      admin_id: 'admin-1',
      action: 'ساخت کد تخفیف NOWRUZ',
      reason: 'کمپین بهاره',
      created_at: '2026-12-28T10:00:00Z',
    },
  ])

  renderApp('/admin/history')

  expect(await screen.findByRole('heading', { name: 'تاریخچهٔ تغییرها' })).toBeInTheDocument()
  expect(screen.getByText('ساخت کد تخفیف NOWRUZ')).toBeInTheDocument()
  expect(screen.getByText('کمپین بهاره')).toBeInTheDocument()
  expect(screen.getByText('مدیر فروشگاه')).toBeInTheDocument()
})

test('shows an empty state when there are no admin events', async () => {
  setCurrentUserId('admin-1')
  writeStorage('admin_events', [])

  renderApp('/admin/history')

  expect(
    await screen.findByRole('heading', { name: 'هنوز تغییری ثبت نشده است' }),
  ).toBeInTheDocument()
})

test('requires a reason before confirming a destructive admin dialog', async () => {
  const user = userEvent.setup()
  const onConfirm = vi.fn()

  render(
    <AdminReasonDialog
      title="رد درخواست"
      description="آیا از رد درخواست مطمئن هستید؟"
      confirmLabel="رد درخواست"
      destructive
      onConfirm={onConfirm}
      onCancel={vi.fn()}
    />,
  )

  await user.click(screen.getByRole('button', { name: 'رد درخواست' }))
  expect(onConfirm).not.toHaveBeenCalled()
  expect(screen.getByText(/نوشتن یک دلیل کوتاه لازم است/)).toBeInTheDocument()

  await user.type(screen.getByLabelText('دلیل تغییر'), '  مدارک کامل نیست  ')
  await user.click(screen.getByRole('button', { name: 'رد درخواست' }))
  expect(onConfirm).toHaveBeenCalledWith('مدارک کامل نیست')
})
