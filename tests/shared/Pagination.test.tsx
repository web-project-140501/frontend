import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { Pagination } from '@/shared/ui/Pagination'

const pageNumbers = () =>
  screen
    .getAllByRole('button')
    .map((button) => button.textContent)
    .filter(Boolean)
    .join(' ')

test('shows the pages around the current one, plus the first and last', () => {
  const { rerender } = render(<Pagination page={1} totalPages={12} onPageChange={() => {}} />)
  expect(pageNumbers()).toBe('۱ ۲ ۳ ۴ ۵ ۱۲')

  rerender(<Pagination page={6} totalPages={12} onPageChange={() => {}} />)
  expect(pageNumbers()).toBe('۱ ۵ ۶ ۷ ۱۲')
  expect(screen.getByRole('button', { name: '۶' })).toHaveAttribute('aria-current', 'page')

  rerender(<Pagination page={12} totalPages={12} onPageChange={() => {}} />)
  expect(pageNumbers()).toBe('۱ ۸ ۹ ۱۰ ۱۱ ۱۲')
  expect(screen.getByRole('button', { name: 'صفحهٔ بعدی' })).toBeDisabled()
})

test('goes to a page by its number and by the arrows', async () => {
  const user = userEvent.setup()
  const handlePageChange = vi.fn()
  render(<Pagination page={2} totalPages={3} onPageChange={handlePageChange} />)

  await user.click(screen.getByRole('button', { name: '۱' }))
  await user.click(screen.getByRole('button', { name: 'صفحهٔ بعدی' }))
  expect(handlePageChange.mock.calls).toEqual([[1], [3]])
})
