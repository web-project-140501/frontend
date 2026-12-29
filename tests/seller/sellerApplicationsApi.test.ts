import { expect, test } from 'vitest'
import { getAdminEvents } from '@/features/admin/api/adminHistoryApi'
import {
  getMySellerApplications,
  getSellerApplications,
  reviewSellerApplication,
  submitSellerApplication,
} from '@/features/seller/api/sellerApplicationsApi'
import { mockUsers } from '@/shared/mock/users'
import { setCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

test('submits a seller application and prevents duplicate pending requests', async () => {
  writeStorage('seller_applications', [])
  setCurrentUserId('customer-1')

  const created = await submitSellerApplication({
    shop_name: 'فروشگاه نگار',
    description: 'لوازم جانبی موبایل',
  })

  expect(created.status).toBe('pending')
  expect(await getMySellerApplications()).toHaveLength(1)

  await expect(
    submitSellerApplication({
      shop_name: 'فروشگاه دوم',
      description: 'توضیح تکراری',
    }),
  ).rejects.toThrow()
})

test('rejects empty shop name or description', async () => {
  writeStorage('seller_applications', [])
  setCurrentUserId('customer-1')

  await expect(
    submitSellerApplication({ shop_name: '   ', description: '' }),
  ).rejects.toMatchObject({
    fieldErrors: {
      shop_name: expect.any(String),
      description: expect.any(String),
    },
  })
})

test('approving an application promotes the user to seller and logs an admin event', async () => {
  writeStorage('admin_events', [])
  writeStorage('users', mockUsers)
  writeStorage('seller_applications', [
    {
      id: 'app-approve-1',
      user_id: 'customer-1',
      shop_name: 'گجت نگار',
      description: 'فروش لوازم جانبی',
      status: 'pending',
      reason: '',
      created_at: '2026-12-23T09:00:00Z',
    },
  ])
  setCurrentUserId('admin-1')

  const updated = await reviewSellerApplication({
    id: 'app-approve-1',
    decision: 'approved',
    reason: 'مدارک معتبر است',
  })

  expect(updated.status).toBe('approved')
  expect(updated.reason).toBe('مدارک معتبر است')

  const users = readStorage('users', mockUsers)
  expect(users.find((user) => user.id === 'customer-1')?.role).toBe('seller')

  const events = await getAdminEvents()
  expect(events.results[0]).toMatchObject({
    reason: 'مدارک معتبر است',
    action: 'تأیید درخواست فروشندگی «گجت نگار»',
  })
})

test('rejecting an application requires a reason and records it in history', async () => {
  writeStorage('admin_events', [])
  writeStorage('seller_applications', [
    {
      id: 'app-reject-1',
      user_id: 'customer-1',
      shop_name: 'گجت نگار',
      description: 'فروش لوازم جانبی',
      status: 'pending',
      reason: '',
      created_at: '2026-12-23T09:00:00Z',
    },
  ])
  setCurrentUserId('admin-1')

  await expect(
    reviewSellerApplication({ id: 'app-reject-1', decision: 'rejected', reason: '   ' }),
  ).rejects.toMatchObject({
    fieldErrors: { reason: expect.any(String) },
  })

  const updated = await reviewSellerApplication({
    id: 'app-reject-1',
    decision: 'rejected',
    reason: 'توضیحات فروشگاه کافی نیست',
  })

  expect(updated.status).toBe('rejected')
  const list = await getSellerApplications({ status: 'rejected' })
  expect(list.count).toBe(1)

  const events = await getAdminEvents()
  expect(events.results[0]).toMatchObject({
    reason: 'توضیحات فروشگاه کافی نیست',
    action: 'رد درخواست فروشندگی «گجت نگار»',
  })
})
