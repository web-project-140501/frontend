import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import {
  createDiscountCode,
  getDiscountCodes,
  setDiscountCodeActive,
  updateDiscountCode,
} from '@/features/admin/api/adminDiscountsApi'
import { getAdminEvents } from '@/features/admin/api/adminHistoryApi'
import { isoToLocalDateInput, localDateInputToEndIso } from '@/features/admin/utils/dates'
import { addToCart } from '@/features/cart/api/cartApi'
import { checkDiscountCode, getCheckout } from '@/features/checkout/api/checkoutApi'
import { mockDiscountCodes } from '@/shared/mock/orders'
import { setCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const baseInput = {
  code: ' spring15 ',
  percent: 15,
  min_order_total: 1000000,
  usage_limit: 10,
  expires_date: '2099-05-20',
  is_active: true,
  reason: 'کمپین بهاره',
}

beforeEach(() => {
  setCurrentUserId('admin-1')
  writeStorage('discount_codes', [])
  writeStorage('admin_events', [])
})

afterEach(() => {
  vi.restoreAllMocks()
})

test('requires an admin user to list or mutate discount codes', async () => {
  setCurrentUserId('customer-1')

  await expect(getDiscountCodes()).rejects.toThrow()
  await expect(createDiscountCode(baseInput)).rejects.toThrow()
})

test('normalizes code, stores local end-of-day ISO, and logs admin history', async () => {
  const created = await createDiscountCode({ ...baseInput, code: ' save۱۰ ' })

  expect(created).toMatchObject({
    code: 'SAVE10',
    percent: 15,
    min_order_total: 1000000,
    usage_limit: 10,
    used_count: 0,
    is_active: true,
    status: 'active',
  })
  expect(isoToLocalDateInput(created.expires_at)).toBe('2099-05-20')
  expect(created.expires_at).toBe(localDateInputToEndIso('2099-05-20'))

  const events = await getAdminEvents()
  expect(events.count).toBe(1)
  expect(events.results[0]).toMatchObject({
    action: 'ساخت کد تخفیف SAVE10',
    reason: 'کمپین بهاره',
  })
})

test('validates code uniqueness, whitespace, percent 1-99, limits, date, and reason', async () => {
  await createDiscountCode(baseInput)

  await expect(createDiscountCode({ ...baseInput, code: 'spring۱۵' })).rejects.toMatchObject({
    fieldErrors: { code: expect.any(String) },
  })

  await expect(createDiscountCode({ ...baseInput, code: 'BAD CODE' })).rejects.toMatchObject({
    fieldErrors: { code: expect.any(String) },
  })

  await expect(
    createDiscountCode({ ...baseInput, code: 'ZERO', percent: 0 }),
  ).rejects.toMatchObject({ fieldErrors: { percent: expect.any(String) } })

  await expect(
    createDiscountCode({ ...baseInput, code: 'FULL', percent: 100 }),
  ).rejects.toMatchObject({ fieldErrors: { percent: expect.any(String) } })

  await expect(
    createDiscountCode({ ...baseInput, code: 'NEG', min_order_total: -1 }),
  ).rejects.toMatchObject({ fieldErrors: { min_order_total: expect.any(String) } })

  await expect(
    createDiscountCode({ ...baseInput, code: 'NOLIM', usage_limit: 0 }),
  ).rejects.toMatchObject({ fieldErrors: { usage_limit: expect.any(String) } })

  await expect(
    createDiscountCode({ ...baseInput, code: 'NODATE', expires_date: '2026-02-30' }),
  ).rejects.toMatchObject({ fieldErrors: { expires_date: expect.any(String) } })

  await expect(
    createDiscountCode({ ...baseInput, code: 'NOREASON', reason: '   ' }),
  ).rejects.toMatchObject({ fieldErrors: { reason: expect.any(String) } })
})

test('preserves used_count on edit and rejects usage_limit below used_count', async () => {
  writeStorage('discount_codes', [
    {
      id: 'd-used',
      code: 'YALDA10',
      percent: 10,
      min_order_total: 500000,
      usage_limit: 10,
      used_count: 4,
      expires_at: '2099-12-31T20:00:00Z',
      is_active: true,
    },
  ])

  await expect(
    updateDiscountCode('d-used', { ...baseInput, code: 'YALDA10', usage_limit: 3 }),
  ).rejects.toMatchObject({ fieldErrors: { usage_limit: expect.any(String) } })

  const updated = await updateDiscountCode('d-used', {
    ...baseInput,
    code: 'YALDA10',
    percent: 25,
    usage_limit: 4,
    reason: 'اصلاح درصد',
  })

  expect(updated.used_count).toBe(4)
  expect(updated.percent).toBe(25)
  expect(updated.status).toBe('exhausted')

  const events = await getAdminEvents()
  expect(events.results[0]).toMatchObject({
    action: 'ویرایش کد تخفیف YALDA10',
    reason: 'اصلاح درصد',
  })
})

test('toggles active status and logs reason to admin history', async () => {
  const created = await createDiscountCode(baseInput)

  const deactivated = await setDiscountCodeActive({
    id: created.id,
    is_active: false,
    reason: 'پایان زودهنگام',
  })
  expect(deactivated.status).toBe('inactive')

  const reactivated = await setDiscountCodeActive({
    id: created.id,
    is_active: true,
    reason: 'تمدید جشنواره',
  })
  expect(reactivated.status).toBe('active')

  const events = await getAdminEvents()
  expect(events.results.map((item) => item.action)).toEqual([
    'فعال‌سازی کد تخفیف SPRING15',
    'غیرفعال‌سازی کد تخفیف SPRING15',
    'ساخت کد تخفیف SPRING15',
  ])
})

test('rolls back discount_codes when saving admin_events fails', async () => {
  const originalSetItem = Storage.prototype.setItem
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key: string,
    value: string,
  ) {
    if (key === 'admin_events') throw new Error('quota exceeded')
    return originalSetItem.call(this, key, value)
  })

  await expect(createDiscountCode(baseInput)).rejects.toThrow(/ذخیره انجام نشد/)
  expect(readStorage('discount_codes', mockDiscountCodes)).toEqual([])
})

test('admin-created discount code works identically in checkout S3 logic', async () => {
  await createDiscountCode({
    code: 'admin۲۰',
    percent: 20,
    min_order_total: 5000000,
    usage_limit: 5,
    expires_date: '2099-12-31',
    is_active: true,
    reason: 'تخفیف آزمایشی',
  })

  setCurrentUserId('customer-1')
  await addToCart('headphone-2', 2)

  expect(await checkDiscountCode(' admin20 ')).toBe('ADMIN20')
  const checkout = await getCheckout({
    address_id: null,
    shipping_method: 'regular',
    discount_code: 'ADMIN20',
  })
  expect(checkout.discount_problem).toBeNull()
  expect(checkout.totals).toMatchObject({
    items_total: 8800000,
    discount_total: 1760000,
    total: 7040000,
  })
})

test('editing a code never changes its current activation state', async () => {
  const code = await createDiscountCode(baseInput)
  const edited = await updateDiscountCode(code.id, { ...baseInput, is_active: false })
  expect(edited.is_active).toBe(true)

  await setDiscountCodeActive({ id: code.id, is_active: false, reason: 'توقف' })
  const staleEdit = await updateDiscountCode(code.id, { ...baseInput, percent: 20 })
  expect(staleEdit.is_active).toBe(false)
  expect(staleEdit.percent).toBe(20)
})

test('editing a percentage preserves the exact expiration until the date changes', async () => {
  const code = mockDiscountCodes[0]
  writeStorage('discount_codes', [code])
  const edited = await updateDiscountCode(code.id, {
    ...baseInput,
    expires_date: isoToLocalDateInput(code.expires_at),
  })
  expect(edited.expires_at).toBe(code.expires_at)
  const extended = await updateDiscountCode(code.id, baseInput)
  expect(extended.expires_at).toBe(localDateInputToEndIso(baseInput.expires_date))
})
