import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { Toast } from '@/shared/ui/Toast'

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
