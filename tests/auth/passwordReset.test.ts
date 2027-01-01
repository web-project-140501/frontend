import { expect, test } from 'vitest'
import { loginDemo, requestPasswordReset } from '@/features/auth/api/authApi'
import { addToCart } from '@/features/cart/api/cartApi'
import { mockUsers } from '@/shared/mock/users'

test.each(['  ', 'bad', 'mail@mail', 'a@b..com', 'a b@example.com'])(
  'rejects an invalid recovery email: %s',
  async (email) => {
    await expect(requestPasswordReset(email)).rejects.toMatchObject({
      fieldErrors: { email: expect.any(String) },
    })
  },
)

test('recovery is the same for known and unknown accounts and leaves the session and cart alone', async () => {
  await loginDemo('customer')
  await addToCart('headphone-1')
  const before = { ...localStorage }
  await expect(
    requestPasswordReset(' ' + mockUsers[0].email.toUpperCase() + ' '),
  ).resolves.toBeUndefined()
  await expect(requestPasswordReset('new@example.com')).resolves.toBeUndefined()
  expect({ ...localStorage }).toEqual(before)
})
