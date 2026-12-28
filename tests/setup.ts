import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { writeStorage } from '@/shared/utils/storage'
import { testProducts } from './testProducts'

beforeEach(() => writeStorage('products', testProducts))

afterEach(() => {
  cleanup()
  localStorage.clear()
})

// jsdom cannot open or close a dialog, so tests only set its open state.
HTMLDialogElement.prototype.showModal = function () {
  this.open = true
}
HTMLDialogElement.prototype.close = function () {
  this.open = false
}
