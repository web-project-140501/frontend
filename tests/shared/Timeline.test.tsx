import { render, screen } from '@testing-library/react'
import { Truck } from 'lucide-react'
import { expect, test } from 'vitest'
import { Timeline, type TimelineItem } from '@/shared/ui/Timeline'

const items: TimelineItem[] = [
  { id: 'placed', title: 'ثبت سفارش' },
  { id: 'shipped', title: 'تحویل به پست', icon: Truck, status: 'current' },
  { id: 'delivered', title: 'تحویل به مشتری', status: 'upcoming' },
]

const stepTexts = () => screen.getAllByRole('listitem').map((step) => step.textContent)

test('numbers the steps in Persian only when asked, and an icon replaces the number', () => {
  const { rerender } = render(<Timeline items={items} />)
  expect(stepTexts()).toEqual(['ثبت سفارش', 'تحویل به پست', 'تحویل به مشتری'])

  rerender(<Timeline items={items} numbered />)
  expect(stepTexts()).toEqual(['۱ثبت سفارش', 'تحویل به پست', '۳تحویل به مشتری'])
})
