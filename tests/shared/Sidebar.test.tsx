import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'
import { Sidebar } from '@/shared/ui/Sidebar'

afterEach(() => vi.unstubAllGlobals())

function setDesktop(matches: boolean) {
  vi.stubGlobal('matchMedia', () => ({
    matches,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

function Panel() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>باز کردن منو</button>
      <Sidebar
        title="پنل فروشنده"
        open={open}
        onOpenChange={setOpen}
        items={[
          { id: 'orders', label: 'سفارش‌ها' },
          { id: 'settings', label: 'تنظیمات', disabled: true },
        ]}
      />
      <button>پشت منو</button>
    </>
  )
}

test('keeps Tab and Shift+Tab in the mobile drawer and restores focus on Escape', async () => {
  setDesktop(false)
  const user = userEvent.setup()
  render(<Panel />)
  const opener = screen.getByRole('button', { name: 'باز کردن منو' })
  await user.click(opener)
  const close = screen.getByRole('button', { name: 'بستن منو' })
  const orders = screen.getByRole('button', { name: 'سفارش‌ها' })
  expect(close).toHaveFocus()
  await user.tab({ shift: true })
  expect(orders).toHaveFocus()
  await user.tab()
  expect(close).toHaveFocus()
  await user.keyboard('{Escape}')
  expect(opener).toHaveFocus()
})

test('handles Tab and Escape even after clicking the drawer title', async () => {
  setDesktop(false)
  const user = userEvent.setup()
  render(<Panel />)
  const opener = screen.getByRole('button', { name: 'باز کردن منو' })
  await user.click(opener)
  const title = screen.getByRole('heading', { name: 'پنل فروشنده' })
  await user.click(title)
  await user.tab()
  expect(screen.getByRole('button', { name: 'بستن منو' })).toHaveFocus()
  await user.click(title)
  await user.keyboard('{Escape}')
  expect(opener).toHaveFocus()
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('keeps the desktop menu in the regular tab order', async () => {
  setDesktop(true)
  const user = userEvent.setup()
  render(<Panel />)
  const opener = screen.getByRole('button', { name: 'باز کردن منو' })
  await user.click(opener)
  expect(opener).toHaveFocus()
  screen.getByRole('button', { name: 'سفارش‌ها' }).focus()
  await user.tab()
  expect(screen.getByRole('button', { name: 'پشت منو' })).toHaveFocus()
})
