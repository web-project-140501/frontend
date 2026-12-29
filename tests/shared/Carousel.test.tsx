import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { Carousel } from '@/shared/ui/Carousel'

test('keeps focus in the carousel when the last step disables the arrow', async () => {
  const user = userEvent.setup()
  render(<Carousel label="عکس‌ها">{['اول', 'دوم']}</Carousel>)
  const next = screen.getByRole('button', { name: 'اسلاید بعدی' })
  next.focus()
  await user.keyboard('{Enter}')
  expect(screen.getByRole('region', { name: 'عکس‌ها' })).toHaveFocus()
  await user.keyboard('{ArrowRight}')
  expect(next).toBeEnabled()
})

test('uses arrow keys on the gallery and leaves text editing to the input inside a slide', async () => {
  const user = userEvent.setup()
  render(
    <Carousel label="گالری">
      <input aria-label="عنوان" defaultValue="abc" />
      <span>تصویر دوم</span>
    </Carousel>,
  )
  const next = screen.getByRole('button', { name: 'اسلاید بعدی' })
  const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'عنوان' })
  await user.click(input)
  await user.keyboard('{ArrowLeft}')
  expect(input.selectionStart).toBe(2)
  expect(next).toBeEnabled()

  await user.tab({ shift: true })
  expect(screen.getByRole('region', { name: 'گالری' })).toHaveFocus()
  await user.keyboard('{ArrowLeft}')
  expect(next).toBeDisabled()
})
