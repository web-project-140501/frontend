import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Select } from '@/shared/ui/Select'

function renderSelect() {
  const onChange = vi.fn()
  render(
    <Select label="مرتب‌سازی" onChange={(event) => onChange(event.target.value)}>
      <option value="new">تازه‌ترین</option>
      <option value="popular" disabled>
        محبوب‌ترین
      </option>
      <option value="cheap">ارزان‌ترین</option>
    </Select>,
  )
  return { onChange, select: screen.getByRole('combobox', { name: 'مرتب‌سازی' }) }
}

// The list repeats the options for the mouse only, so it is hidden from screen readers.
const listItems = () => screen.queryAllByRole('listitem', { hidden: true })

test('chooses from the list with the mouse', async () => {
  const user = userEvent.setup()
  const { onChange, select } = renderSelect()

  await user.click(select)
  expect(listItems()).toHaveLength(3)

  await user.click(listItems()[1])
  expect(onChange).not.toHaveBeenCalled()

  await user.click(listItems()[2])
  expect(onChange).toHaveBeenCalledExactlyOnceWith('cheap')
  expect(select).toHaveValue('cheap')
  expect(listItems()).toHaveLength(0)
})

test('works with the keyboard, skips disabled options and closes when left', async () => {
  const user = userEvent.setup()
  const { select } = renderSelect()

  await user.tab()
  await user.keyboard(' {ArrowDown}')
  expect(select).toHaveValue('cheap')
  expect(listItems()).toHaveLength(3)

  await user.keyboard('{Escape}')
  expect(listItems()).toHaveLength(0)

  await user.keyboard(' ')
  await user.tab()
  expect(listItems()).toHaveLength(0)
})
