import { beforeEach, expect, test } from 'vitest'
import { addAddress, getAddresses, updateAddress } from '@/features/account/api/addressesApi'
import { loginDemo } from '@/features/auth/api/authApi'
import { mockAddresses } from '@/shared/mock/users'

beforeEach(async () => {
  await loginDemo('customer')
})

test('rejects letters instead of silently changing a phone number or postal code', async () => {
  const [original] = await getAddresses()
  const invalid = { ...original, phone: '۰۹۱۲الف۳۴۵۶۷۸۹', postal_code: '۱۲۳۴۵-۶۷۸۹۰x' }
  const errors = { fieldErrors: { phone: expect.any(String), postal_code: expect.any(String) } }
  await expect(addAddress(invalid)).rejects.toMatchObject(errors)
  await expect(updateAddress(original.id, invalid)).rejects.toMatchObject(errors)
  expect(await getAddresses()).toEqual([original])
})

test('normalizes Persian and Arabic numbers with spaces and internal hyphens', async () => {
  const saved = await addAddress({
    ...mockAddresses[0],
    phone: ' ۰۹۱۲ ٣٤٥ 6789 ',
    postal_code: '۱۲۳۴۵-۶۷۸۹۰',
  })
  expect(saved).toMatchObject({ phone: '09123456789', postal_code: '1234567890' })
})
