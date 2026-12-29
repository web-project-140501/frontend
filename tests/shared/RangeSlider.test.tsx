import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { expect, test } from 'vitest'
import { RangeSlider } from '@/shared/ui/RangeSlider'

function PriceRange() {
  const [value, setValue] = useState<[number, number]>([20, 60])
  return <RangeSlider label="بازهٔ قیمت" value={value} onChange={setValue} />
}

test('moves each handle and never lets one pass the other', () => {
  render(<PriceRange />)
  expect(screen.getByRole('group', { name: 'بازهٔ قیمت' })).toBeInTheDocument()
  const lowest = screen.getByRole('slider', { name: 'حداقل' })
  const highest = screen.getByRole('slider', { name: 'حداکثر' })

  fireEvent.change(lowest, { target: { value: '30' } })
  expect(screen.getByText('۳۰ تا ۶۰')).toBeInTheDocument()

  fireEvent.change(lowest, { target: { value: '90' } })
  expect(lowest).toHaveValue('60')

  fireEvent.change(highest, { target: { value: '10' } })
  expect(highest).toHaveValue('60')
  expect(screen.getByText('۶۰ تا ۶۰')).toBeInTheDocument()
})
