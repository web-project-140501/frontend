import { readStorage, writeStorage } from './storage'

const storageKey = 'current_user_id'

// Returns null for a guest.
export function getCurrentUserId() {
  return readStorage<string | null>(storageKey, null)
}

export function setCurrentUserId(userId: string | null) {
  writeStorage(storageKey, userId)
}
