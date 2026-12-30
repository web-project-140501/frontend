import { expect, test } from 'vitest'
import { getAdminEvents, recordAdminEvent } from '@/features/admin/api/adminHistoryApi'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'

test('requires an admin user to record or read history', async () => {
  setCurrentUserId('customer-1')

  await expect(
    recordAdminEvent({ action: 'تغییر آزمایشی', reason: 'دلیل معتبر' }),
  ).rejects.toThrow()
  await expect(getAdminEvents()).rejects.toThrow()
})

test('rejects an empty or whitespace-only reason', async () => {
  setCurrentUserId('admin-1')

  await expect(recordAdminEvent({ action: 'حذف نظر', reason: '   ' })).rejects.toMatchObject({
    fieldErrors: { reason: expect.any(String) },
  })
})

test('records an admin event with trimmed reason and returns newest first', async () => {
  setCurrentUserId('admin-1')
  writeStorage('admin_events', [])

  await recordAdminEvent({ action: 'ویرایش دسته', reason: '  اصلاح نام  ' })
  const page = await getAdminEvents()

  expect(page.count).toBe(1)
  expect(page.results[0]).toMatchObject({
    admin_id: 'admin-1',
    admin_name: 'مدیر فروشگاه',
    action: 'ویرایش دسته',
    reason: 'اصلاح نام',
  })
})
