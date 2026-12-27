import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, test } from 'vitest'
import { useScrollingDown } from '@/app/useScrollingDown'

function scrollTo(position: number) {
  act(() => {
    window.scrollY = position
    window.dispatchEvent(new Event('scroll'))
  })
}

afterEach(() => {
  window.scrollY = 0
})

test('is true only after scrolling down far enough', () => {
  const { result } = renderHook(() => useScrollingDown())

  scrollTo(200)
  expect(result.current).toBe(false)

  scrollTo(300)
  expect(result.current).toBe(true)
})

test('is false again after scrolling up a little', () => {
  const { result } = renderHook(() => useScrollingDown())
  scrollTo(600)

  scrollTo(597)
  expect(result.current).toBe(true)

  scrollTo(580)
  expect(result.current).toBe(false)
})

test('counts the distance again after scrolling up', () => {
  const { result } = renderHook(() => useScrollingDown())
  scrollTo(600)
  scrollTo(500)

  scrollTo(700)
  expect(result.current).toBe(false)

  scrollTo(800)
  expect(result.current).toBe(true)
})
