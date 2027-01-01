import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { CatalogFilters } from '@/features/products/components/CatalogFilters'

test('changes category immediately and waits for valid prices', async () => {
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
  expect(apply).toHaveBeenCalledWith({ category: 'audio' })
  expect(screen.queryByRole('button', { name: 'اعمال فیلترها' })).toBeNull()
  apply.mockClear()
  const min = screen.getByLabelText('حداقل قیمت (تومان)')
  const max = screen.getByLabelText('حداکثر قیمت (تومان)')
  await user.type(min, '-۵')
  await user.type(max, '٣')
  expect(min).toBeInvalid()
  await user.clear(min)
  await user.type(min, '۴')
  expect(max).toBeInvalid()
  expect(apply).not.toHaveBeenCalled()
  await user.clear(max)
  await user.type(max, '١٢')
  expect(apply).not.toHaveBeenCalled()
  await waitFor(() => expect(apply).toHaveBeenCalledWith({ min: 4, max: 12 }, true))
  expect(apply).toHaveBeenCalledTimes(1)
  expect(max).toHaveFocus()
})
