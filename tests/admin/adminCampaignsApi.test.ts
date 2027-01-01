import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  createCampaign,
  getCampaigns,
  getCampaignTargets,
  updateCampaign,
} from '@/features/admin/api/adminCampaignsApi'
import { getAdminEvents } from '@/features/admin/api/adminHistoryApi'
import {
  isoToLocalDateInput,
  localDateInputToEndIso,
  localDateInputToStartIso,
} from '@/features/admin/utils/dates'
import { mockCampaigns } from '@/shared/mock/orders'
import { mockUsers } from '@/shared/mock/users'
import { setCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const baseInput = {
  title: 'جشنواره موبایل',
  percent: 20,
  target_type: 'category' as const,
  target_id: 'mobile',
  starts_date: '2026-01-01',
  ends_date: '2099-01-10',
  reason: 'کمپین فصلی',
}

beforeEach(() => {
  setCurrentUserId('admin-1')
  writeStorage('campaigns', [])
  writeStorage('admin_events', [])
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('requires an admin user to read or manage campaigns', async () => {
  setCurrentUserId('customer-1')

  await expect(getCampaigns()).rejects.toThrow()
  await expect(getCampaignTargets()).rejects.toThrow()
  await expect(createCampaign(baseInput)).rejects.toThrow()
})

test('resolves seller names in order: product seller_name, approved application shop_name, user.name', async () => {
  writeStorage('users', [
    ...mockUsers,
    {
      id: 'seller-app-only',
      name: 'کاربر درخواست',
      email: 'app@example.com',
      password: 'demo',
      role: 'seller',
      is_active: true,
    },
    {
      id: 'seller-user-only',
      name: 'فروشنده جدید',
      email: 'new@example.com',
      password: 'demo',
      role: 'seller',
      is_active: true,
    },
  ])
  writeStorage('seller_applications', [
    {
      id: 'app-approved',
      user_id: 'seller-app-only',
      shop_name: 'فروشگاه تاییدشده',
      description: 'توضیح',
      status: 'approved',
      reason: 'تایید شد',
      created_at: '2026-12-01T00:00:00Z',
    },
  ])

  const targets = await getCampaignTargets()
  expect(targets.sellers).toEqual(
    expect.arrayContaining([
      { id: 'seller-ava', name: 'فروشگاه آوا' },
      { id: 'seller-digino', name: 'دیجینو' },
      { id: 'seller-app-only', name: 'فروشگاه تاییدشده' },
      { id: 'seller-user-only', name: 'فروشنده جدید' },
    ]),
  )
})

test('creates and updates campaigns with category XOR seller and logs admin history', async () => {
  const created = await createCampaign(baseInput)

  expect(created).toMatchObject({
    title: 'جشنواره موبایل',
    percent: 20,
    category_id: 'mobile',
    seller_id: null,
    target_type: 'category',
    target_name: 'موبایل و لوازم جانبی',
    status: 'active',
  })
  expect(created.starts_at).toBe(localDateInputToStartIso('2026-01-01'))
  expect(created.ends_at).toBe(localDateInputToEndIso('2099-01-10'))
  expect(isoToLocalDateInput(created.starts_at)).toBe('2026-01-01')
  expect(isoToLocalDateInput(created.ends_at)).toBe('2099-01-10')

  const updated = await updateCampaign(created.id, {
    title: 'تخفیف فروشگاه آوا',
    percent: 12,
    target_type: 'seller',
    target_id: 'seller-ava',
    starts_date: '2099-05-05',
    ends_date: '2099-05-05',
    reason: 'تغییر هدف کمپین',
  })

  expect(updated).toMatchObject({
    category_id: null,
    seller_id: 'seller-ava',
    target_type: 'seller',
    target_name: 'فروشگاه آوا',
    status: 'upcoming',
  })

  const events = await getAdminEvents()
  expect(events.results.map((event) => event.action)).toEqual([
    'ویرایش کمپین «تخفیف فروشگاه آوا»',
    'ساخت کمپین «جشنواره موبایل»',
  ])
})

test('validates percent range, date ordering, target existence, and reason', async () => {
  await expect(createCampaign({ ...baseInput, title: '  ' })).rejects.toMatchObject({
    fieldErrors: { title: expect.any(String) },
  })
  await expect(createCampaign({ ...baseInput, percent: 100 })).rejects.toMatchObject({
    fieldErrors: { percent: expect.any(String) },
  })
  await expect(
    createCampaign({ ...baseInput, target_type: 'seller', target_id: 'mobile' }),
  ).rejects.toMatchObject({ fieldErrors: { target_id: expect.any(String) } })
  await expect(
    createCampaign({ ...baseInput, starts_date: '2027-05-10', ends_date: '2027-05-09' }),
  ).rejects.toMatchObject({ fieldErrors: { ends_date: expect.any(String) } })
  await expect(createCampaign({ ...baseInput, reason: '' })).rejects.toMatchObject({
    fieldErrors: { reason: expect.any(String) },
  })
})

test('filters campaigns by upcoming, active, and ended status', async () => {
  await createCampaign({
    ...baseInput,
    title: 'آینده',
    starts_date: '2099-01-01',
    ends_date: '2099-01-05',
  })
  await createCampaign({
    ...baseInput,
    title: 'فعال',
    starts_date: '2020-01-01',
    ends_date: '2099-01-05',
  })
  await createCampaign({
    ...baseInput,
    title: 'تمام‌شده',
    starts_date: '2020-01-01',
    ends_date: '2020-01-05',
  })

  expect((await getCampaigns({ status: 'upcoming' })).results.map((c) => c.title)).toEqual([
    'آینده',
  ])
  expect((await getCampaigns({ status: 'active' })).results.map((c) => c.title)).toEqual(['فعال'])
  expect((await getCampaigns({ status: 'ended' })).results.map((c) => c.title)).toEqual([
    'تمام‌شده',
  ])
})

test('rolls back campaigns when saving admin_events fails', async () => {
  const originalSetItem = Storage.prototype.setItem
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key: string,
    value: string,
  ) {
    if (key === 'admin_events') throw new Error('quota exceeded')
    return originalSetItem.call(this, key, value)
  })

  await expect(createCampaign(baseInput)).rejects.toThrow(/ذخیره انجام نشد/)
  expect(readStorage('campaigns', mockCampaigns)).toEqual([])
})

test('editing a campaign preserves exact times for each unchanged date', async () => {
  const campaign = mockCampaigns[0]
  writeStorage('campaigns', [campaign])
  const input = {
    ...baseInput,
    starts_date: isoToLocalDateInput(campaign.starts_at),
    ends_date: isoToLocalDateInput(campaign.ends_at),
  }
  const edited = await updateCampaign(campaign.id, input)
  expect(edited.starts_at).toBe(campaign.starts_at)
  expect(edited.ends_at).toBe(campaign.ends_at)
  const extended = await updateCampaign(campaign.id, { ...input, ends_date: '2099-03-01' })
  expect(extended.starts_at).toBe(campaign.starts_at)
  expect(extended.ends_at).toBe(localDateInputToEndIso('2099-03-01'))
})
