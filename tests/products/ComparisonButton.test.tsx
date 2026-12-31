import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { ComparisonButton } from '@/features/products/components/ComparisonButton'

const togglePopover = vi.fn()
beforeEach(() => {
  togglePopover.mockClear()
  HTMLElement.prototype.togglePopover = togglePopover
})

test('the scale announces the action and toggles with the keyboard', async () => {
  const user = userEvent.setup()
  const props = { title: 'هدفون', onToggle: vi.fn(), full: false, selected: false }
  const { rerender } = render(<ComparisonButton {...props} />)
  const button = screen.getByRole('button', { name: 'مقایسهٔ هدفون', pressed: false })
  await user.tab()
  expect(button).toHaveFocus()
  expect(togglePopover).toHaveBeenLastCalledWith(true)
  expect(button).toHaveAccessibleDescription('افزودن به مقایسه')
  await user.keyboard(' ')
  expect(props.onToggle).toHaveBeenCalledOnce()
  rerender(<ComparisonButton {...props} selected full />)
  expect(button).toHaveAttribute('aria-pressed', 'true')
  expect(button).toHaveAccessibleDescription('حذف از مقایسه')
  await user.keyboard('{Enter}')
  expect(props.onToggle).toHaveBeenCalledTimes(2)
})

test('the fifth button explains the limit on hover and blocks both mouse and keyboard', async () => {
  const user = userEvent.setup()
  const toggle = vi.fn()
  render(<ComparisonButton title="هدفون" selected={false} full onToggle={toggle} />)
  const button = screen.getByRole('button')
  await user.hover(button)
  expect(togglePopover).toHaveBeenLastCalledWith(true)
  expect(button).toHaveAccessibleDescription('حداکثر چهار کالا قابل مقایسه است')
  expect(button).toHaveAttribute('aria-disabled', 'true')
  await user.click(button)
  await user.keyboard('{Enter} ')
  expect(toggle).not.toHaveBeenCalled()
})
