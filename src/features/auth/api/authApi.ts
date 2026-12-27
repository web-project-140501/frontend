import { mockUsers, type MockUser } from '@/shared/mock/users'
import type { User } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { getCurrentUserId, setCurrentUserId } from '@/shared/utils/session'
import { readStorage } from '@/shared/utils/storage'

export type LoginInput = {
  email: string
  password: string
}

function readUsers() {
  return readStorage<MockUser[]>('users', mockUsers)
}

// The password must not leave this file.
function withoutPassword({ id, name, email, role, is_active }: MockUser): User {
  return { id, name, email, role, is_active }
}

// Phase 2: GET /api/auth/me/
export async function getCurrentUser(): Promise<User | null> {
  const user = readUsers().find((item) => item.id === getCurrentUserId())
  return user?.is_active ? withoutPassword(user) : null
}

// Phase 2: POST /api/auth/login/
export async function login({ email, password }: LoginInput): Promise<User> {
  const user = readUsers().find((item) => item.email === email && item.password === password)
  if (!user) throw new ApiError('ایمیل یا گذرواژه درست نیست.')
  if (!user.is_active) throw new ApiError('این حساب غیرفعال است. با پشتیبانی تماس بگیرید.')

  setCurrentUserId(user.id)
  return withoutPassword(user)
}

// Phase 2: POST /api/auth/logout/
export async function logout(): Promise<void> {
  setCurrentUserId(null)
}
