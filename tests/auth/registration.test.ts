import { expect, test } from 'vitest'
import { getCurrentUser, login, logout, register } from '@/features/auth/api/authApi'
import { ApiError } from '@/shared/utils/ApiError'

import './browserCrypto'

const account = { name: ' نگار ', email: ' Test@Example.COM ', password: 'a sample passphrase' }

test.each(['name@shop..com', 'name.@shop.com', 'name@-shop.com', 'name@shop.com.'])(
  'rejects malformed email %s before creating an account',
  async (email) => {
    await expect(register({ ...account, email })).rejects.toMatchObject({
      fieldErrors: { email: 'یک ایمیل معتبر وارد کنید.' },
    })
    expect(await getCurrentUser()).toBeNull()
  },
)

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
