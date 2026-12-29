import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { DatePicker } from '@/shared/ui/DatePicker'

afterEach(() => vi.useRealTimers())

test('opens on the nearest allowed day when today is too early and returns an ISO date', async () => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 26, 12))
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(<DatePicker label="تاریخ تحویل" min="2026-12-27" onChange={onChange} />)

  await user.click(screen.getByRole('button', { name: 'تاریخ تحویل' }))
  const firstDay = screen.getByRole('button', { name: '۶ دی ۱۴۰۵' })
  expect(firstDay).toHaveFocus()
  await user.keyboard('{ArrowRight}')
  expect(firstDay).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(onChange).toHaveBeenCalledWith('2026-12-27')
})

test('keeps keyboard focus in range when paging past the last month and restores it on Escape', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(
    <DatePicker
      label="تاریخ تحویل"
      value="2026-12-27"
      min="2026-12-20"
      max="2027-01-20"
      onChange={onChange}
    />,
  )
  const trigger = screen.getByRole('button', { name: 'تاریخ تحویل' })
  await user.click(trigger)
  await user.keyboard('{PageDown}')
  expect(screen.getByRole('button', { name: '۶ دی ۱۴۰۵' })).toHaveFocus()
  expect(screen.getByRole('button', { name: 'ماه بعد' })).toBeDisabled()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(trigger).toHaveFocus()
  expect(onChange).not.toHaveBeenCalled()
})

test('pages from the day reached with the arrow keys', async () => {
  const user = userEvent.setup()
  render(<DatePicker label="تاریخ" value="2026-12-27" onChange={vi.fn()} />)
  await user.click(screen.getByRole('button', { name: 'تاریخ' }))
  await user.keyboard('{ArrowLeft}{PageDown}')
  expect(screen.getByRole('button', { name: '۷ بهمن ۱۴۰۵' })).toHaveFocus()
})
