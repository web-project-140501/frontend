import { act, renderHook } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { useScrollingDown } from '@/shared/hooks/useScrollingDown'

function scrollTo(position: number) {
  act(() => {
    window.scrollY = position
    window.dispatchEvent(new Event('scroll'))
  })
}

function renderScrollHook() {
  return renderHook(() => ({ ...useScrollingDown(), navigate: useNavigate() }), {
    wrapper: MemoryRouter,
  })
}

afterEach(() => {
  window.scrollY = 0
})

test('is true only after scrolling down far enough', () => {
  const { result } = renderScrollHook()

  scrollTo(200)
  expect(result.current.isScrollingDown).toBe(false)

  scrollTo(300)
  expect(result.current.isScrollingDown).toBe(true)
})

test('is false again after scrolling up a little', () => {
  const { result } = renderScrollHook()
  scrollTo(600)

  scrollTo(597)
  expect(result.current.isScrollingDown).toBe(true)

  scrollTo(580)
  expect(result.current.isScrollingDown).toBe(false)
})

test('counts the distance again after scrolling up', () => {
  const { result } = renderScrollHook()
  scrollTo(600)
  scrollTo(500)

  scrollTo(700)
  expect(result.current.isScrollingDown).toBe(false)

  scrollTo(800)
  expect(result.current.isScrollingDown).toBe(true)
})

test('starts again after opening another address, even if the page jumped down', () => {
  const { result } = renderScrollHook()
  scrollTo(600)
  expect(result.current.isScrollingDown).toBe(true)

  window.scrollY = 1100
  act(() => {
    void result.current.navigate('/#discounted')
  })
  scrollTo(1100)
  expect(result.current.isScrollingDown).toBe(false)

  scrollTo(1400)
  expect(result.current.isScrollingDown).toBe(true)
})
