import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test, vi } from 'vitest'
import { Toast } from '@/shared/ui/Toast'
import { renderApp } from '../renderApp'

afterEach(() => vi.useRealTimers())

test.each(['mouse', 'keyboard'])(
  'waits for both hover and focus to end when the %s leaves first',
  (first) => {
    vi.useFakeTimers()
    const dismiss = vi.fn()
    render(<Toast description="ذخیره شد" durationMs={1000} onDismiss={dismiss} />)
    const toast = screen.getByRole('status')
    const close = screen.getByRole('button', { name: 'بستن اعلان' })
    vi.advanceTimersByTime(400)
    fireEvent.mouseEnter(toast)
    fireEvent.focus(close)
    if (first === 'mouse') fireEvent.mouseLeave(toast)
    else fireEvent.blur(close)
    vi.advanceTimersByTime(2000)
    expect(dismiss).not.toHaveBeenCalled()

    if (first === 'mouse') fireEvent.blur(close)
    else fireEvent.mouseLeave(toast)
    vi.advanceTimersByTime(599)
    expect(dismiss).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(dismiss).toHaveBeenCalledOnce()
  },
)

test('any page can show a toast, and it can be closed', async () => {
  const user = userEvent.setup()
  renderApp('/showcase')

  await user.click(await screen.findByRole('button', { name: 'اعلان موفق' }))
  expect(screen.getByText('به علاقه‌مندی‌ها اضافه شد.')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'بستن اعلان' }))
  expect(screen.queryByText('به علاقه‌مندی‌ها اضافه شد.')).not.toBeInTheDocument()
})

test('a second toast does not restart the time of the first one', async () => {
  renderApp('/showcase')
  const success = await screen.findByRole('button', { name: 'اعلان موفق' })
  vi.useFakeTimers()

  fireEvent.click(success)
  act(() => vi.advanceTimersByTime(4000))
  fireEvent.click(screen.getByRole('button', { name: 'اعلان خطا' }))
  act(() => vi.advanceTimersByTime(1000))

  expect(screen.queryByText('به علاقه‌مندی‌ها اضافه شد.')).not.toBeInTheDocument()
  expect(screen.getByText('ذخیره نشد. دوباره تلاش کنید.')).toBeInTheDocument()
})
