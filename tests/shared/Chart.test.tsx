import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Chart } from '@/shared/ui/Chart'

test.each([0, 1, 2, 94])(
  'shows distinct, evenly spaced labels for a maximum of %i orders',
  (value) => {
    render(<Chart title="سفارش‌ها" data={[{ label: 'دی', value }]} />)
    // Read the visible axis labels, excluding the table for screen readers.
    const labels = screen
      .getAllByText(/^[۰-۹]+$/, { selector: 'text' })
      .map((node) => node.textContent)
    expect(labels).toEqual(value === 94 ? ['۰', '۲۴', '۴۸', '۷۲', '۹۶'] : ['۰', '۱', '۲', '۳', '۴'])
    expect(
      screen.getByRole('button', { name: 'دی: ' + value.toLocaleString('fa-IR') }),
    ).toBeInTheDocument()
  },
)
