import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { mockUsers } from '@/shared/mock/users'
import { setCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

test('admin rejects a seller application and the reason shows in admin history', async () => {
  const user = userEvent.setup()
  setCurrentUserId('admin-1')
  writeStorage('admin_events', [])
  writeStorage('seller_applications', [
    {
      id: 'app-g1',
      user_id: 'customer-1',
      shop_name: 'گجت نگار',
      description: 'فروش لوازم جانبی گوشی',
      status: 'pending',
      reason: '',
      created_at: '2026-12-23T09:00:00Z',
    },
  ])

  renderApp('/admin/applications')

  await user.click(await screen.findByRole('button', { name: 'رد درخواست گجت نگار' }))
  await user.type(screen.getByLabelText('دلیل رد'), 'مدارک هویتی ناقص است')
  await user.click(screen.getByRole('button', { name: 'رد درخواست' }))

  expect(await screen.findByText('مدارک هویتی ناقص است')).toBeInTheDocument()
  expect(within(screen.getByRole('table')).getByText('رد شده')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'تاریخچهٔ تغییرها' }))

  expect(await screen.findByRole('heading', { name: 'تاریخچهٔ تغییرها' })).toBeInTheDocument()
  expect(screen.getByText('مدارک هویتی ناقص است')).toBeInTheDocument()
  expect(screen.getByText('رد درخواست فروشندگی «گجت نگار»')).toBeInTheDocument()
})

test('admin approves a seller application using primary dialog and promotes the user', async () => {
  const user = userEvent.setup()
  setCurrentUserId('admin-1')
  writeStorage('users', mockUsers)
  writeStorage('admin_events', [])
  writeStorage('seller_applications', [
    {
      id: 'app-approve-ui',
      user_id: 'customer-1',
      shop_name: 'گجت نگار',
      description: 'فروش لوازم جانبی گوشی',
      status: 'pending',
      reason: '',
      created_at: '2026-12-23T09:00:00Z',
    },
  ])

  renderApp('/admin/applications')

  await user.click(await screen.findByRole('button', { name: 'تأیید درخواست گجت نگار' }))
  await user.type(screen.getByLabelText('دلیل تأیید'), 'همهٔ شرایط تأیید شد')
  await user.click(screen.getByRole('button', { name: 'تأیید درخواست' }))

  expect(await screen.findByText('همهٔ شرایط تأیید شد')).toBeInTheDocument()
  expect(within(screen.getByRole('table')).getByText('تأیید شده')).toBeInTheDocument()
  expect(readStorage('users', mockUsers).find((item) => item.id === 'customer-1')?.role).toBe(
    'seller',
  )
})

test.each(['تأیید', 'رد'])(
  'keeps the pending filter and shows the previous page after %s',
  async (decision) => {
    const user = userEvent.setup()
    setCurrentUserId('admin-1')
    writeStorage(
      'seller_applications',
      Array.from({ length: 11 }, (_, i) => ({
        id: 'app-' + i,
        user_id: i === 10 ? 'customer-1' : 'applicant-' + i,
        shop_name: 'فروشگاه ' + i,
        description: 'فروش لباس',
        status: 'pending',
        reason: '',
        created_at: new Date(1730000000000 - i * 1000).toISOString(),
      })),
    )
    renderApp('/admin/applications')
    await user.selectOptions(await screen.findByRole('combobox', { name: 'وضعیت' }), 'pending')
    await user.click(await screen.findByRole('button', { name: 'صفحهٔ بعدی' }))
    await user.click(await screen.findByRole('button', { name: decision + ' درخواست فروشگاه 10' }))
    await user.type(screen.getByLabelText('دلیل ' + decision), 'نتیجهٔ بررسی')
    await user.click(screen.getByRole('button', { name: decision + ' درخواست' }))
    expect(await screen.findByText('فروشگاه 0')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'وضعیت' })).toHaveValue('pending')
    expect(screen.queryByText('فروشگاه 10')).not.toBeInTheDocument()
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(11)
  },
)
