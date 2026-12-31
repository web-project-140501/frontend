import { mockAdminEvents } from '@/shared/mock/support'
import { mockUsers, type MockUser } from '@/shared/mock/users'
import type { Page } from '@/shared/types/api'
import type { AdminEvent } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { paginate } from '@/shared/utils/paginate'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorageBatch } from '@/shared/utils/storage'

const storageKey = 'admin_events'

export type AdminEventItem = AdminEvent & {
  admin_name: string
}

export type AdminEventFilters = {
  page?: number
  page_size?: number
}

export type RecordAdminEventInput = {
  action: string
  reason: string
}

function readAdminEvents() {
  return readStorage<AdminEvent[]>(storageKey, mockAdminEvents)
}

function requireCurrentAdmin(): MockUser {
  const userId = getCurrentUserId()
  const user = readStorage<MockUser[]>('users', mockUsers).find((item) => item.id === userId)
  if (!user || !user.is_active || user.role !== 'admin') {
    throw new ApiError('فقط مدیر سامانه می‌تواند این تغییر را انجام دهد.')
  }
  return user
}

export function validateAdminReason(reason: string): string {
  const trimmed = reason.trim()
  if (!trimmed) {
    throw new ApiError('دلیل تغییر را وارد کنید.', {
      reason: 'برای ثبت این تغییر در تاریخچه، نوشتن یک دلیل کوتاه لازم است.',
    })
  }
  return trimmed
}

// Phase 2: GET /api/admin/events/
export async function getAdminEvents(
  filters: AdminEventFilters = {},
): Promise<Page<AdminEventItem>> {
  requireCurrentAdmin()
  const usersById = new Map(
    readStorage<MockUser[]>('users', mockUsers).map((user) => [user.id, user.name]),
  )
  const events = readAdminEvents()
    .toSorted((a, b) => b.created_at.localeCompare(a.created_at))
    .map((event) => ({
      ...event,
      admin_name: usersById.get(event.admin_id) ?? 'مدیر سامانه',
    }))

  return paginate(events, filters.page, filters.page_size)
}

// Prepare the history entry without saving it before the related change succeeds.
export function prepareAdminEvent({ action, reason }: RecordAdminEventInput) {
  const admin = requireCurrentAdmin()
  const cleanReason = validateAdminReason(reason)
  const cleanAction = action.trim()

  if (!cleanAction) {
    throw new ApiError('شرح تغییر مشخص نیست.')
  }

  const event: AdminEvent = {
    id: `event-${crypto.randomUUID()}`,
    admin_id: admin.id,
    action: cleanAction,
    reason: cleanReason,
    created_at: new Date().toISOString(),
  }

  return { event, history: { [storageKey]: [event, ...readAdminEvents()] } }
}

// Phase 2: POST /api/admin/events/
export async function recordAdminEvent(input: RecordAdminEventInput): Promise<AdminEvent> {
  const { event, history } = prepareAdminEvent(input)
  writeStorageBatch(history)
  return event
}
