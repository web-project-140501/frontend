import { mockNotifications } from '@/shared/mock/support'
import type { Notification } from '@/shared/types/models'
import { readStorage } from '@/shared/utils/storage'

const storageKey = 'notifications'

export type NotificationInput = Pick<Notification, 'user_id' | 'kind' | 'text'>

// Prepares new notifications without saving them. Pass the result to writeStorageBatch together
// with the change they are about, so both are saved or neither is.
// Phase 2: the server adds them itself.
export function prepareNotifications(inputs: NotificationInput[]) {
  const created_at = new Date().toISOString()
  const added = inputs.map((input): Notification => ({
    ...input,
    id: crypto.randomUUID(),
    is_read: false,
    created_at,
  }))
  return {
    [storageKey]: [...added, ...readStorage<Notification[]>(storageKey, mockNotifications)],
  }
}
