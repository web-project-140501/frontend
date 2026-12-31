import { prepareAdminEvent, validateAdminReason } from '@/features/admin/api/adminHistoryApi'
import { mockSellerApplications, mockUsers, type MockUser } from '@/shared/mock/users'
import type { Page } from '@/shared/types/api'
import type { SellerApplication } from '@/shared/types/models'
import type { ApplicationStatus } from '@/shared/types/statuses'
import { ApiError } from '@/shared/utils/ApiError'
import { paginate } from '@/shared/utils/paginate'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage, writeStorageBatch } from '@/shared/utils/storage'

const applicationsStorageKey = 'seller_applications'
const usersStorageKey = 'users'

export type SellerApplicationItem = SellerApplication & {
  user_name: string
  user_email: string
}

export type SellerApplicationFilters = {
  status?: ApplicationStatus | 'all'
  page?: number
  page_size?: number
}

export type SubmitSellerApplicationInput = {
  shop_name: string
  description: string
}

export type ReviewSellerApplicationInput = {
  id: string
  decision: 'approved' | 'rejected'
  reason: string
}

function readApplications() {
  return readStorage<SellerApplication[]>(applicationsStorageKey, mockSellerApplications)
}

function readUsers() {
  return readStorage<MockUser[]>(usersStorageKey, mockUsers)
}

function requireCurrentUser(): MockUser {
  const userId = getCurrentUserId()
  const user = readUsers().find((item) => item.id === userId)
  if (!user || !user.is_active) {
    throw new ApiError('برای ادامه باید وارد حساب کاربری شوید.')
  }
  return user
}

function requireCurrentAdmin(): MockUser {
  const user = requireCurrentUser()
  if (user.role !== 'admin') {
    throw new ApiError('فقط مدیر سامانه به درخواست‌های فروشندگی دسترسی دارد.')
  }
  return user
}

// Phase 2: GET /api/seller-applications/me/
export async function getMySellerApplications(): Promise<SellerApplication[]> {
  const user = requireCurrentUser()
  return readApplications()
    .filter((application) => application.user_id === user.id)
    .toSorted((a, b) => b.created_at.localeCompare(a.created_at))
}

// Phase 2: POST /api/seller-applications/
export async function submitSellerApplication({
  shop_name,
  description,
}: SubmitSellerApplicationInput): Promise<SellerApplication> {
  const user = requireCurrentUser()
  if (user.role !== 'customer') {
    throw new ApiError('حساب شما در حال حاضر مشتری نیست و امکان ثبت درخواست جدید وجود ندارد.')
  }

  const applications = readApplications()
  if (
    applications.some(
      (application) => application.user_id === user.id && application.status === 'pending',
    )
  ) {
    throw new ApiError('شما یک درخواست در انتظار بررسی دارید. تا اعلام نتیجه صبر کنید.')
  }

  const fieldErrors: Record<string, string> = {}
  const cleanShopName = shop_name.trim()
  const cleanDescription = description.trim()

  if (!cleanShopName) {
    fieldErrors.shop_name = 'نام فروشگاه را وارد کنید.'
  }
  if (!cleanDescription) {
    fieldErrors.description = 'توضیح کوتاهی دربارهٔ کالاها و فعالیت فروشگاه بنویسید.'
  }
  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('لطفاً خطاهای فرم را برطرف کنید.', fieldErrors)
  }

  const application: SellerApplication = {
    id: `application-${crypto.randomUUID()}`,
    user_id: user.id,
    shop_name: cleanShopName,
    description: cleanDescription,
    status: 'pending',
    reason: '',
    created_at: new Date().toISOString(),
  }

  writeStorage(applicationsStorageKey, [application, ...applications])
  return application
}

// Phase 2: GET /api/admin/seller-applications/
export async function getSellerApplications(
  filters: SellerApplicationFilters = {},
): Promise<Page<SellerApplicationItem>> {
  requireCurrentAdmin()
  const usersById = new Map(readUsers().map((user) => [user.id, user]))

  let applications = readApplications().toSorted((a, b) => b.created_at.localeCompare(a.created_at))
  if (filters.status && filters.status !== 'all') {
    applications = applications.filter((application) => application.status === filters.status)
  }

  const enriched: SellerApplicationItem[] = applications.map((application) => {
    const applicant = usersById.get(application.user_id)
    return {
      ...application,
      user_name: applicant?.name ?? 'کاربر ناشناس',
      user_email: applicant?.email ?? '—',
    }
  })

  return paginate(enriched, filters.page, filters.page_size)
}

// Phase 2: POST /api/admin/seller-applications/:id/review/
export async function reviewSellerApplication({
  id,
  decision,
  reason,
}: ReviewSellerApplicationInput): Promise<SellerApplication> {
  requireCurrentAdmin()
  const cleanReason = validateAdminReason(reason)

  const applications = readApplications()
  const index = applications.findIndex((application) => application.id === id)
  if (index === -1) {
    throw new ApiError('این درخواست فروشندگی پیدا نشد.')
  }

  const existing = applications[index]
  if (existing.status !== 'pending') {
    throw new ApiError('این درخواست قبلاً بررسی شده است.')
  }

  const updated: SellerApplication = {
    ...existing,
    status: decision,
    reason: cleanReason,
  }

  const nextApplications = [...applications]
  nextApplications[index] = updated
  const changes: Record<string, unknown> = { [applicationsStorageKey]: nextApplications }
  if (decision === 'approved') {
    const users = readUsers()
    const applicant = users.find((user) => user.id === existing.user_id)
    if (!applicant?.is_active || applicant.role !== 'customer') {
      throw new ApiError('فقط درخواست مشتری فعال قابل تأیید است. حساب متقاضی را بررسی کنید.')
    }
    changes[usersStorageKey] = users.map((user) =>
      user.id === applicant.id ? { ...user, role: 'seller' } : user,
    )
  }

  const action =
    decision === 'approved'
      ? `تأیید درخواست فروشندگی «${existing.shop_name}»`
      : `رد درخواست فروشندگی «${existing.shop_name}»`

  const { history } = prepareAdminEvent({ action, reason: cleanReason })
  writeStorageBatch({ ...changes, ...history })
  return updated
}
