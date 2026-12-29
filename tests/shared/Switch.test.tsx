import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { Switch } from '@/shared/ui/Switch'

test('turns on and off from its label and the keyboard', async () => {
  const user = userEvent.setup()
  render(<Switch label="خبر تخفیف‌ها" />)
  const control = screen.getByRole('switch', { name: 'خبر تخفیف‌ها' })
  expect(control).not.toBeChecked()

  await user.click(screen.getByText('خبر تخفیف‌ها'))
  expect(control).toBeChecked()

  await user.keyboard(' ')
  expect(control).not.toBeChecked()
})
