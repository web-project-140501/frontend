import { normalizeCode } from '@/features/checkout/utils/discountCode'
import { mockDiscountCodes } from '@/shared/mock/orders'
import { mockUsers, type MockUser } from '@/shared/mock/users'
import type { Page } from '@/shared/types/api'
import type { DiscountCode } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { paginate } from '@/shared/utils/paginate'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorageBatch } from '@/shared/utils/storage'
import { localDateInputToEndIso } from '../utils/dates'
import { prepareAdminEvent, validateAdminReason } from './adminHistoryApi'

const storageKey = 'discount_codes'

export type DiscountCodeStatus = 'active' | 'inactive' | 'expired' | 'exhausted'

export const discountCodeStatusLabels: Record<DiscountCodeStatus, string> = {
  active: 'فعال',
  inactive: 'غیرفعال',
  expired: 'منقضی شده',
  exhausted: 'تکمیل ظرفیت',
}

export type DiscountCodeItem = DiscountCode & {
  status: DiscountCodeStatus
}

export type DiscountCodeFilters = {
  status?: DiscountCodeStatus | 'all'
  page?: number
  page_size?: number
}

export type DiscountCodeInput = {
  code: string
  percent: number
  min_order_total: number
  usage_limit: number
  expires_date: string
  is_active: boolean
  reason: string
}

export type SetDiscountCodeActiveInput = {
  id: string
  is_active: boolean
  reason: string
}

function readDiscountCodes() {
  return readStorage<DiscountCode[]>(storageKey, mockDiscountCodes)
}

function requireCurrentAdmin(): MockUser {
  const userId = getCurrentUserId()
  const user = readStorage<MockUser[]>('users', mockUsers).find((item) => item.id === userId)
  if (!user || !user.is_active || user.role !== 'admin') {
    throw new ApiError('فقط مدیر سامانه می‌تواند کدهای تخفیف را مدیریت کند.')
  }
  return user
}

function getDiscountCodeStatus(code: DiscountCode, now = new Date()): DiscountCodeStatus {
  if (!code.is_active) return 'inactive'
  if (new Date(code.expires_at) <= now) return 'expired'
  if (code.used_count >= code.usage_limit) return 'exhausted'
  return 'active'
}

function toItem(code: DiscountCode, now = new Date()): DiscountCodeItem {
  return {
    ...code,
    status: getDiscountCodeStatus(code, now),
  }
}

function validateDiscountCodeInput(
  input: DiscountCodeInput,
  existingCodes: DiscountCode[],
  current?: DiscountCode,
) {
  const fieldErrors: Record<string, string> = {}
  const cleanCode = normalizeCode(input.code)

  if (!cleanCode) {
    fieldErrors.code = 'کد تخفیف را وارد کنید.'
  } else if (/\s/.test(cleanCode)) {
    fieldErrors.code = 'کد تخفیف نباید فاصله داشته باشد.'
  } else if (
    existingCodes.some((item) => item.id !== current?.id && normalizeCode(item.code) === cleanCode)
  ) {
    fieldErrors.code = 'این کد تخفیف قبلاً ثبت شده است.'
  }

  if (!Number.isSafeInteger(input.percent) || input.percent < 1 || input.percent > 99) {
    fieldErrors.percent = 'درصد تخفیف باید عدد صحیح بین ۱ تا ۹۹ باشد.'
  }

  if (!Number.isSafeInteger(input.min_order_total) || input.min_order_total < 0) {
    fieldErrors.min_order_total = 'حداقل مبلغ سفارش باید عدد صحیح نامنفی باشد.'
  }

  if (!Number.isSafeInteger(input.usage_limit) || input.usage_limit < 1) {
    fieldErrors.usage_limit = 'سقف استفاده باید حداقل ۱ باشد.'
  } else if (current && input.usage_limit < current.used_count) {
    const used = current.used_count.toLocaleString('fa-IR')
    fieldErrors.usage_limit = `سقف استفاده نمی‌تواند کمتر از تعداد استفاده شده (${used}) باشد.`
  }

  const expiresAt = localDateInputToEndIso(input.expires_date, current?.expires_at)
  if (!expiresAt) {
    fieldErrors.expires_date = 'تاریخ انقضای معتبر انتخاب کنید.'
  }

  let cleanReason = ''
  try {
    cleanReason = validateAdminReason(input.reason)
  } catch (error) {
    if (error instanceof ApiError && error.fieldErrors.reason) {
      fieldErrors.reason = error.fieldErrors.reason
    } else {
      throw error
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('لطفاً خطاهای فرم را برطرف کنید.', fieldErrors)
  }

  return {
    code: cleanCode,
    percent: input.percent,
    min_order_total: input.min_order_total,
    usage_limit: input.usage_limit,
    expires_at: expiresAt!,
    is_active: input.is_active,
    reason: cleanReason,
  }
}

// Phase 2: GET /api/admin/discount-codes/
export async function getDiscountCodes(
  filters: DiscountCodeFilters = {},
): Promise<Page<DiscountCodeItem>> {
  requireCurrentAdmin()
  const now = new Date()
  let items = readDiscountCodes().map((code) => toItem(code, now))

  if (filters.status && filters.status !== 'all') {
    items = items.filter((item) => item.status === filters.status)
  }

  return paginate(items, filters.page, filters.page_size)
}

// Phase 2: POST /api/admin/discount-codes/
export async function createDiscountCode(input: DiscountCodeInput): Promise<DiscountCodeItem> {
  requireCurrentAdmin()
  const codes = readDiscountCodes()
  const validated = validateDiscountCodeInput(input, codes)

  const newCode: DiscountCode = {
    id: `discount-${crypto.randomUUID()}`,
    code: validated.code,
    percent: validated.percent,
    min_order_total: validated.min_order_total,
    usage_limit: validated.usage_limit,
    used_count: 0,
    expires_at: validated.expires_at,
    is_active: validated.is_active,
  }

  const { history } = prepareAdminEvent({
    action: `ساخت کد تخفیف ${newCode.code}`,
    reason: validated.reason,
  })
  writeStorageBatch({
    [storageKey]: [newCode, ...codes],
    ...history,
  })

  return toItem(newCode)
}

// Phase 2: PATCH /api/admin/discount-codes/:id/
export async function updateDiscountCode(
  id: string,
  input: DiscountCodeInput,
): Promise<DiscountCodeItem> {
  requireCurrentAdmin()
  const codes = readDiscountCodes()
  const index = codes.findIndex((item) => item.id === id)
  if (index === -1) {
    throw new ApiError('این کد تخفیف پیدا نشد.')
  }

  const existing = codes[index]
  const validated = validateDiscountCodeInput(input, codes, existing)

  // Only the separate status action may change activation, even after a stale edit.
  const updated: DiscountCode = {
    ...existing,
    code: validated.code,
    percent: validated.percent,
    min_order_total: validated.min_order_total,
    usage_limit: validated.usage_limit,
    expires_at: validated.expires_at,
  }

  const nextCodes = [...codes]
  nextCodes[index] = updated
  const { history } = prepareAdminEvent({
    action: `ویرایش کد تخفیف ${updated.code}`,
    reason: validated.reason,
  })
  writeStorageBatch({
    [storageKey]: nextCodes,
    ...history,
  })

  return toItem(updated)
}

// Phase 2: PATCH /api/admin/discount-codes/:id/status/
export async function setDiscountCodeActive({
  id,
  is_active,
  reason,
}: SetDiscountCodeActiveInput): Promise<DiscountCodeItem> {
  requireCurrentAdmin()
  const cleanReason = validateAdminReason(reason)
  const codes = readDiscountCodes()
  const index = codes.findIndex((item) => item.id === id)
  if (index === -1) {
    throw new ApiError('این کد تخفیف پیدا نشد.')
  }

  const existing = codes[index]
  if (existing.is_active === is_active) {
    throw new ApiError(
      is_active ? 'این کد تخفیف هم‌اکنون فعال است.' : 'این کد تخفیف هم‌اکنون غیرفعال است.',
    )
  }

  const updated: DiscountCode = { ...existing, is_active }
  const nextCodes = [...codes]
  nextCodes[index] = updated
  const action = is_active
    ? `فعال‌سازی کد تخفیف ${existing.code}`
    : `غیرفعال‌سازی کد تخفیف ${existing.code}`

  const { history } = prepareAdminEvent({ action, reason: cleanReason })
  writeStorageBatch({
    [storageKey]: nextCodes,
    ...history,
  })

  return toItem(updated)
}
