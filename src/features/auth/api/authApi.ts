import { mockUsers, type MockUser } from '@/shared/mock/users'
import type { Role, User } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { getCurrentUserId, setCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

export type LoginInput = {
  email: string
  password: string
}

export type RegisterInput = LoginInput & { name: string }

function isValidEmail(email: string) {
  const [mailbox, domain = '', ...extra] = email.split('@')
  if (extra.length || !domain.includes('.')) return false
  const validMailbox = mailbox.split('.').every((part) => /^[^\s@,;:()<>"]+$/.test(part))
  const validDomain = domain
    .split('.')
    .every((part) => /^[\p{L}\p{N}-]+$/u.test(part) && !part.startsWith('-') && !part.endsWith('-'))
  return validMailbox && validDomain
}

function emailError(email: string) {
  if (!email) return 'ایمیل را وارد کنید.'
  if (!isValidEmail(email)) return 'یک ایمیل معتبر وارد کنید.'
}

// The demo acknowledges a request without looking up the account or changing its password.
// Phase 2: POST /api/auth/password-reset/
export async function requestPasswordReset(input: string): Promise<void> {
  const error = emailError(input.trim().toLowerCase())
  if (error) throw new ApiError('اطلاعات فرم را بررسی کنید.', { email: error })
}

function validate(input: LoginInput | RegisterInput) {
  const errors: Record<string, string> = {}
  if ('name' in input && !input.name.trim()) errors.name = 'نامتان را بنویسید.'
  const email = input.email.trim().toLowerCase()
  const error = emailError(email)
  if (error) errors.email = error
  if (!input.password.trim()) errors.password = 'گذرواژه را وارد کنید.'
  else if ('name' in input && input.password.length < 8)
    errors.password = 'گذرواژه باید حداقل ۸ نویسه داشته باشد.'
  if (Object.keys(errors).length) throw new ApiError('اطلاعات فرم را بررسی کنید.', errors)
  return email
}

// Phase 1 only. Use the random account id as a salt so we never save a typed password.
async function passwordHash(password: string, id: string) {
  if (!crypto.subtle) throw new ApiError('برای ورود و ثبت‌نام، سایت را روی اتصال امن باز کنید.')
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      iterations: 600_000,
      salt: encoder.encode(id),
    },
    key,
    256,
  )
  return btoa(String.fromCharCode(...new Uint8Array(bits)))
}

function readUsers() {
  return readStorage<MockUser[]>('users', mockUsers)
}

function saveSession(id: string | null) {
  try {
    setCurrentUserId(id)
  } catch {
    throw new ApiError('ذخیرهٔ وضعیت ورود انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.')
  }
}

function saveUsers(users: MockUser[]) {
  try {
    writeStorage('users', users)
  } catch {
    throw new ApiError('ذخیرهٔ حساب انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کنید.')
  }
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
export async function login(input: LoginInput): Promise<User> {
  const email = validate(input)
  const user = readUsers().find((item) => item.email.toLowerCase() === email)
  const isDemo = mockUsers.some((item) => item.id === user?.id)
  const password = user && !isDemo ? await passwordHash(input.password, user.id) : input.password
  if (!user || user.password !== password) throw new ApiError('ایمیل یا گذرواژه درست نیست.')
  if (!user.is_active) throw new ApiError('این حساب غیرفعال است. با پشتیبانی تماس بگیرید.')

  saveSession(user.id)
  return withoutPassword(user)
}

// Phase 1 only: the role shortcuts use the same login checks as the form.
export async function loginDemo(role: Role) {
  const account = mockUsers.find((user) => user.role === role)
  if (!account) throw new ApiError('حساب نمونه پیدا نشد.')
  return login({ email: account.email, password: account.password })
}

// Phase 2: POST /api/auth/register/
export async function register(input: RegisterInput): Promise<User> {
  const email = validate(input)
  if (!crypto.randomUUID) throw new ApiError('برای ثبت‌نام، سایت را روی اتصال امن باز کنید.')
  const id = crypto.randomUUID()
  const password = await passwordHash(input.password, id)
  const users = readUsers()
  if (users.some((user) => user.email.toLowerCase() === email)) {
    throw new ApiError('ثبت‌نام انجام نشد.', { email: 'این ایمیل قبلاً ثبت شده است. وارد شوید.' })
  }
  const user: MockUser = {
    id,
    name: input.name.trim(),
    email,
    password,
    role: 'customer',
    is_active: true,
  }
  saveUsers([...users, user])
  try {
    saveSession(id)
  } catch (error) {
    // A failed signup must not reserve the email and prevent another attempt.
    saveUsers(users)
    throw error
  }
  return withoutPassword(user)
}

// Phase 2: POST /api/auth/logout/
export async function logout(): Promise<void> {
  saveSession(null)
}
