import { expect, test, vi } from 'vitest'
import { ApiError } from '@/shared/utils/ApiError'
import { writeStorageBatch } from '@/shared/utils/storage'

test('restores both missing and existing keys when a later write fails', () => {
  localStorage.setItem('first', '  [1] ')
  const save = Storage.prototype.setItem
  const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    key,
    value,
  ) {
    if (key === 'last') throw new DOMException('Full', 'QuotaExceededError')
    save.call(this, key, value)
  })
  try {
    expect(() => writeStorageBatch({ first: [2], second: [], last: true })).toThrow(ApiError)
    expect(localStorage.getItem('first')).toBe('  [1] ')
    expect(localStorage.getItem('second')).toBeNull()
  } finally {
    spy.mockRestore()
  }
})
