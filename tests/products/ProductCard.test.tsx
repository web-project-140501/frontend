import { screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('shows the colors of a product, and nothing for a product without colors', async () => {
  renderApp('/products')

  const [headphone, phone] = await screen.findAllByRole('article')

  expect(within(headphone).getByRole('img', { name: 'رنگ‌ها: مشکی، سفید' })).toBeInTheDocument()
  expect(within(phone).queryByRole('img', { name: /رنگ‌ها/ })).not.toBeInTheDocument()
})

test('shows the special sale badge only on discounted products', async () => {
  renderApp('/products')

  const [headphone, phone] = await screen.findAllByRole('article')

  expect(within(phone).getByText('فروش ویژه')).toBeInTheDocument()
  expect(within(headphone).queryByText('فروش ویژه')).not.toBeInTheDocument()
})

test('shows the rating, and nothing for a product without reviews', async () => {
  renderApp('/products')

  const [headphone, phone] = await screen.findAllByRole('article')

  expect(
    within(headphone).getByRole('img', { name: 'امتیاز ۴٫۵ از ۵، از ۱ نظر' }),
  ).toBeInTheDocument()
  expect(within(phone).queryByRole('img', { name: /امتیاز/ })).not.toBeInTheDocument()
})

test('home cards keep the wishlist as their only action', async () => {
  renderApp('/')
  const featured = await screen.findByRole('region', { name: 'پیشنهاد بلوما' })
  const cards = await within(featured).findAllByRole('article')
  for (const card of cards) {
    expect(within(card).getAllByRole('button')).toHaveLength(1)
    expect(within(card).getByRole('button', { name: /علاقه‌مندی/ })).toBeInTheDocument()
  }
})
