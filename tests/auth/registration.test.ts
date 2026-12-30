import { afterEach, expect, test, vi } from 'vitest'
import { getCurrentUser, login, loginDemo, logout, register } from '@/features/auth/api/authApi'
import { ApiError } from '@/shared/utils/ApiError'

import './browserCrypto'

const account = { name: ' نگار ', email: ' Test@Example.COM ', password: 'a sample passphrase' }

afterEach(() => vi.restoreAllMocks())

test.each(['name@shop..com', 'name.@shop.com', 'name@-shop.com', 'name@shop.com.'])(
  'rejects malformed email %s before creating an account',
  async (email) => {
    await expect(register({ ...account, email })).rejects.toMatchObject({
      fieldErrors: { email: 'یک ایمیل معتبر وارد کنید.' },
    })
    expect(await getCurrentUser()).toBeNull()
  },
)

test('a failed session write does not leave an account blocking a retry', async () => {
  const save = Storage.prototype.setItem
  const storage = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    if (key === 'current_user_id') throw new DOMException('Full', 'QuotaExceededError')
    save.call(this, key, value)
  })
  await expect(register(account)).rejects.toBeInstanceOf(ApiError)
  expect(await getCurrentUser()).toBeNull()
  storage.mockRestore()
  await expect(register(account)).resolves.toMatchObject({ email: 'test@example.com' })
})

test('reports a storage failure on login as an API error', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
    throw new DOMException('Full', 'QuotaExceededError')
  })
  await expect(loginDemo('customer')).rejects.toBeInstanceOf(ApiError)
  expect(await getCurrentUser()).toBeNull()
})

test('registers a customer, keeps the password private and supports signing in again', async () => {
  const user = await register(account)
  expect(user).toMatchObject({
    name: 'نگار',
    email: 'test@example.com',
    role: 'customer',
    is_active: true,
  })
  expect(user).not.toHaveProperty('password')
  expect(localStorage.getItem('users')).not.toContain(account.password)
  expect(await getCurrentUser()).toEqual(user)
  await logout()
  await expect(login({ ...account, password: 'incorrect' })).rejects.toBeInstanceOf(ApiError)
  expect(await getCurrentUser()).toBeNull()
  expect(await login({ email: 'test@example.com', password: account.password })).toEqual(user)
})

test('rejects a duplicate email without signing in or replacing the original customer', async () => {
  await register(account)
  await logout()
  await expect(register({ ...account, email: 'test@example.com' })).rejects.toMatchObject({
    fieldErrors: { email: expect.any(String) },
  })
  expect(await getCurrentUser()).toBeNull()
})
