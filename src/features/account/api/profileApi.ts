import { mockUsers, type MockUser } from '@/shared/mock/users'
import { ApiError } from '@/shared/utils/ApiError'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

// The email cannot change, because people sign in with it.
export type ProfileInput = { name: string }

// Phase 2: PATCH /api/auth/me/
export async function updateProfile(input: ProfileInput): Promise<void> {
  const name = input.name.trim()
  if (!name) throw new ApiError('اطلاعات فرم را بررسی کنید.', { name: 'نامتان را بنویسید.' })

  const userId = getCurrentUserId()
  const users = readStorage<MockUser[]>('users', mockUsers)
  if (!users.some(({ id }) => id === userId)) throw new ApiError('اول وارد حساب شوید.')
  try {
    writeStorage(
      'users',
      users.map((user) => (user.id === userId ? { ...user, name } : user)),
    )
  } catch {
    throw new ApiError('تغییرها ذخیره نشد. فضای مرورگر را بررسی کنید.')
  }
}
