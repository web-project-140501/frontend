import { mockAddresses } from '@/shared/mock/users'
import type { Address } from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { toEnglishDigits } from '@/shared/utils/digits'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

export type AddressInput = Omit<Address, 'id' | 'user_id'>

function readAddresses() {
  return readStorage<Address[]>('addresses', mockAddresses)
}

function saveAddresses(addresses: Address[]) {
  try {
    writeStorage('addresses', addresses)
  } catch {
    throw new ApiError('تغییر نشانی ذخیره نشد. فضای مرورگر را بررسی کنید.')
  }
}

// Users can change only their own addresses.
function findOwn(addressId: string) {
  const userId = getCurrentUserId()
  const address = readAddresses().find(({ id, user_id }) => id === addressId && user_id === userId)
  if (!address) throw new ApiError('این نشانی پیدا نشد.')
  return address
}

// Normalize only digits and separators. Keep other characters so validation rejects them.
function addressDigits(value: string) {
  return value
    .trim()
    .replace(/[۰-۹٠-٩]/g, toEnglishDigits)
    .replace(/(\d)[ -](?=\d)/g, '$1')
}

// Returns the input without extra spaces, and with English digits in the numbers.
function validate(input: AddressInput): AddressInput {
  const address = {
    title: input.title.trim(),
    receiver_name: input.receiver_name.trim(),
    phone: addressDigits(input.phone),
    province: input.province.trim(),
    city: input.city.trim(),
    street: input.street.trim(),
    postal_code: addressDigits(input.postal_code),
  }

  const errors: Record<string, string> = {}
  if (!address.title) errors.title = 'یک نام بنویسید، مثل خانه.'
  if (!address.receiver_name) errors.receiver_name = 'نام گیرنده را بنویسید.'
  if (!/^09\d{9}$/.test(address.phone))
    errors.phone = 'شمارهٔ موبایل ۱۱ رقم است و با ۰۹ شروع می‌شود.'
  if (!address.province) errors.province = 'استان را بنویسید.'
  if (!address.city) errors.city = 'شهر را بنویسید.'
  if (!address.street) errors.street = 'نشانی کامل را بنویسید.'
  if (!/^\d{10}$/.test(address.postal_code)) errors.postal_code = 'کد پستی ۱۰ رقم است.'
  if (Object.keys(errors).length) throw new ApiError('اطلاعات نشانی را بررسی کنید.', errors)
  return address
}

// Phase 2: GET /api/addresses/
export async function getAddresses(): Promise<Address[]> {
  const userId = getCurrentUserId()
  return readAddresses().filter((address) => address.user_id === userId)
}

// Phase 2: POST /api/addresses/
export async function addAddress(input: AddressInput): Promise<Address> {
  const userId = getCurrentUserId()
  if (!userId) throw new ApiError('اول وارد حساب شوید.')

  const address = { ...validate(input), id: crypto.randomUUID(), user_id: userId }
  saveAddresses([...readAddresses(), address])
  return address
}

// Phase 2: PATCH /api/addresses/<address id>/
export async function updateAddress(addressId: string, input: AddressInput): Promise<Address> {
  const address = { ...findOwn(addressId), ...validate(input) }
  saveAddresses(readAddresses().map((item) => (item.id === addressId ? address : item)))
  return address
}

// Orders keep their own copy of the address, so they do not change.
// Phase 2: DELETE /api/addresses/<address id>/
export async function deleteAddress(addressId: string): Promise<void> {
  findOwn(addressId)
  saveAddresses(readAddresses().filter(({ id }) => id !== addressId))
}
