import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test, vi } from 'vitest'
import { Tooltip } from '@/shared/ui/Tooltip'

// jsdom has no popovers yet.
const togglePopover = vi.fn()

beforeEach(() => {
  togglePopover.mockClear()
  HTMLElement.prototype.togglePopover = togglePopover
})

test('opens on hover and closes when the pointer leaves', async () => {
  const user = userEvent.setup()
  render(
    <Tooltip text="ویرایش">
      <button aria-label="ویرایش" />
    </Tooltip>,
  )

  await user.hover(screen.getByRole('button', { name: 'ویرایش' }))
  expect(togglePopover).toHaveBeenLastCalledWith(true)

  await user.unhover(screen.getByRole('button'))
  expect(togglePopover).toHaveBeenLastCalledWith(false)
})

test('opens on keyboard focus, describes the button and keeps its own handlers', async () => {
  const user = userEvent.setup()
  const handleFocus = vi.fn()
  render(
    <Tooltip text="برای همیشه حذف می‌شود">
      <button onFocus={handleFocus}>حذف</button>
    </Tooltip>,
  )

  await user.tab()
  expect(togglePopover).toHaveBeenLastCalledWith(true)
  expect(handleFocus).toHaveBeenCalledOnce()
  expect(screen.getByRole('button')).toHaveAccessibleDescription('برای همیشه حذف می‌شود')

  await user.tab()
  expect(togglePopover).toHaveBeenLastCalledWith(false)
})
