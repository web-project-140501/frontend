import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'
import { QuantityInput } from '@/shared/ui/QuantityInput'

function Example({ start = 2 }: { start?: number }) {
  const [value, setValue] = useState(start)
  return <QuantityInput value={value} onChange={setValue} max={12} />
}

test('a form can keep an invalid draft visible and wait for a correction', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  const onValidityChange = vi.fn()
  render(
    <QuantityInput value={1} max={3} onChange={onChange} onValidityChange={onValidityChange} />,
  )
  const input = screen.getByRole('spinbutton')
  await user.clear(input)
  await user.type(input, '۵{Enter}')
  await user.tab()
  expect(input).toHaveValue('۵')
  expect(onValidityChange).toHaveBeenLastCalledWith(false)
  expect(onChange).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'افزایش تعداد' }))
  expect(onValidityChange).toHaveBeenLastCalledWith(true)
  expect(onChange).toHaveBeenCalledWith(2)
})

test('shows Persian digits and changes with the buttons and arrow keys', async () => {
  const user = userEvent.setup()
  render(<Example />)
  const input = screen.getByRole('spinbutton', { name: 'تعداد' })
  expect(input).toHaveValue('۲')

  await user.click(screen.getByRole('button', { name: 'افزایش تعداد' }))
  expect(input).toHaveValue('۳')

  await user.click(screen.getByRole('button', { name: 'کاهش تعداد' }))
  await user.type(input, '{ArrowDown}')
  expect(input).toHaveValue('۱')
  expect(screen.getByRole('button', { name: 'کاهش تعداد' })).toBeDisabled()
})

test('accepts Persian and English digits', async () => {
  const user = userEvent.setup()
  render(<Example />)
  const input = screen.getByRole('spinbutton', { name: 'تعداد' })

  await user.clear(input)
  await user.type(input, '۱۰')
  expect(input).toHaveAttribute('aria-valuenow', '10')

  await user.clear(input)
  await user.type(input, '7')
  expect(input).toHaveValue('۷')
})

test('says when the maximum is reached and does not go over it', async () => {
  const user = userEvent.setup()
  render(<Example />)
  const input = screen.getByRole('spinbutton', { name: 'تعداد' })
  expect(screen.queryByText('حداکثر')).not.toBeInTheDocument()

  await user.clear(input)
  await user.type(input, '50{Enter}')

  expect(input).toHaveValue('۱۲')
  expect(screen.getByText('حداکثر')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'افزایش تعداد' })).toBeDisabled()
})

test('goes back to the last number when it is left empty', async () => {
  const user = userEvent.setup()
  render(<Example />)
  const input = screen.getByRole('spinbutton', { name: 'تعداد' })

  await user.clear(input)
  await user.tab()

  expect(input).toHaveValue('۲')
})
