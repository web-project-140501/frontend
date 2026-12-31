import { beforeEach, expect, test, vi } from 'vitest'
import { reviewSellerApplication } from '@/features/seller/api/sellerApplicationsApi'
import { mockUsers } from '@/shared/mock/users'
import { ApiError } from '@/shared/utils/ApiError'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'

beforeEach(() => setCurrentUserId('admin-1'))
const approve = () =>
  reviewSellerApplication({ id: 'application-1', decision: 'approved', reason: 'بررسی شد' })

test.each(['seller_applications', 'users', 'admin_events'])(
  'can retry after failing to save %s',
  async (blocked) => {
    const before = { ...localStorage }
    const save = Storage.prototype.setItem
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
      this: Storage,
      key,
      value,
    ) {
      if (key === blocked) throw new DOMException('Full', 'QuotaExceededError')
      save.call(this, key, value)
    })
    try {
      await expect(approve()).rejects.toBeInstanceOf(ApiError)
      expect({ ...localStorage }).toEqual(before)
    } finally {
      spy.mockRestore()
    }
    await expect(approve()).resolves.toMatchObject({ status: 'approved' })
  },
)

test.each(['missing', 'inactive', 'not customer'])(
  'does not promote an applicant who is %s',
  async (state) => {
    const others = mockUsers.filter((user) => user.id !== 'customer-1')
    if (state !== 'missing')
      others.push({
        ...mockUsers[0],
        is_active: state !== 'inactive',
        role: state === 'inactive' ? 'customer' : 'admin',
      })
    writeStorage('users', others)
    const before = { ...localStorage }
    await expect(approve()).rejects.toBeInstanceOf(ApiError)
    expect({ ...localStorage }).toEqual(before)
  },
)
