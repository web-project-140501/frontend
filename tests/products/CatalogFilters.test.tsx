import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { CatalogFilters } from '@/features/products/components/CatalogFilters'

test('keeps an invalid draft, focuses the error and applies the corrected filters together', async () => {
  const user = userEvent.setup()
  const apply = vi.fn()
  render(
    <CatalogFilters
      filters={{ q: ' هدفون ' }}
      categories={[{ id: 'audio', name: 'صوتی' }]}
      onApply={apply}
    />,
  )
  await user.click(screen.getByLabelText('صوتی'))
  const min = screen.getByLabelText('حداقل قیمت (تومان)')
  const max = screen.getByLabelText('حداکثر قیمت (تومان)')
  await user.type(min, '-۵')
  await user.type(max, '٣')
  const submit = screen.getByRole('button', { name: 'اعمال فیلترها' })
  await user.click(submit)
  expect(min).toHaveFocus()
  expect(min).toBeInvalid()
  await user.clear(min)
  await user.type(min, '۴')
  await user.click(submit)
  expect(max).toHaveFocus()
  expect(max).toBeInvalid()
  expect(apply).not.toHaveBeenCalled()
  await user.clear(max)
  await user.type(max, '١٢{Enter}')
  expect(apply).toHaveBeenCalledWith({ q: 'هدفون', category: 'audio', min: 4, max: 12 })
})
