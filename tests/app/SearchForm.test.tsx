import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'

test('opens the product list when the user searches', async () => {
  const user = userEvent.setup()
  renderApp()

  await user.type(screen.getByRole('searchbox', { name: 'جستجوی کالا' }), 'هدفون{Enter}')

  expect(await screen.findByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
})

test('clears the search text and returns to the search box', async () => {
  const user = userEvent.setup()
  renderApp()
  const searchBox = screen.getByRole('searchbox', { name: 'جستجوی کالا' })

  await user.type(searchBox, 'هدفون')
  await user.click(screen.getByRole('button', { name: 'پاک کردن جستجو' }))

  expect(searchBox).toHaveValue('')
  expect(searchBox).toHaveFocus()
})

test('enables the search button only when there is text', async () => {
  const user = userEvent.setup()
  renderApp()
  const searchBox = screen.getByRole('searchbox', { name: 'جستجوی کالا' })
  const searchButton = screen.getByRole('button', { name: 'جستجو' })
  expect(searchButton).toBeDisabled()

  await user.type(searchBox, '   ')
  expect(searchButton).toBeDisabled()

  await user.type(searchBox, 'هدفون')
  expect(searchButton).toBeEnabled()
})

test('keeps comparison choices when starting a fresh search from the header', async () => {
  const user = userEvent.setup()
  renderApp('/products?category=mobile&page=2&compare=phone&compare=mugs')
  await screen.findByRole('link', { name: 'مقایسه' })
  await user.type(screen.getByRole('searchbox', { name: 'جستجوی کالا' }), 'هدفون{Enter}')
  await screen.findByRole('link', { name: 'هدفون بی‌سیم' })
  const compare = screen.getByRole('link', { name: 'مقایسه' })
  const url = new URL(compare.getAttribute('href')!, 'https://example.test')
  expect(url.searchParams.getAll('compare')).toEqual(['phone', 'mugs'])
  expect(url.searchParams.get('q')).toBe('هدفون')
  expect(url.searchParams.has('category')).toBe(false)
  expect(url.searchParams.has('page')).toBe(false)
})
