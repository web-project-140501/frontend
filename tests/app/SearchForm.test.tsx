import { fireEvent, screen, within } from '@testing-library/react'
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

test('previews the latest query with a photo, price and highlighted match, then opens details', async () => {
  const user = userEvent.setup()
  renderApp('/login')
  const box = screen.getByRole('searchbox')
  await user.type(box, 'بي سيم')
  expect(screen.queryByRole('region', { name: 'پیشنهادهای جستجو' })).toBeNull()
  const panel = await screen.findByRole('region', { name: 'پیشنهادهای جستجو' })
  const link = await within(panel).findByRole('link', { name: /هدفون/ })
  expect(link.querySelector('img')).toBeInTheDocument()
  expect(link.querySelector('mark')).toHaveTextContent('بی‌سیم')
  expect(link).toHaveTextContent('۴٬۲۵۰٬۰۰۰')
  await user.keyboard('{ArrowDown}')
  expect(link).toHaveFocus()
  await user.keyboard('{ArrowUp}')
  expect(box).toHaveFocus()
  await user.keyboard('{Escape}')
  expect(panel).not.toBeInTheDocument()
  expect(box).toHaveValue('بي سيم')
  await user.click(box)
  await user.keyboard('{ArrowDown}{Enter}')
  await screen.findByRole('heading', { name: 'هدفون بی‌سیم' })
  expect(box).toHaveValue('')
})

test('limits suggestions to four and links to the complete results with the comparison intact', async () => {
  const user = userEvent.setup()
  renderApp('/products?compare=phone&compare=mugs')
  await user.type(screen.getByRole('searchbox'), 'ی')
  const panel = await screen.findByRole('region', { name: 'پیشنهادهای جستجو' })
  const more = await within(panel).findByRole('link', { name: /مشاهدهٔ همهٔ نتایج/ })
  expect(within(panel).getAllByRole('link')).toHaveLength(5)
  expect(more.getAttribute('href')).toContain('compare=phone&compare=mugs')
  await user.click(more)
  expect(panel).not.toBeInTheDocument()
  await screen.findByRole('button', { name: /حذف فیلتر ی/ })
})

test('closes empty suggestions on outside interaction', async () => {
  const user = userEvent.setup()
  renderApp('/login')
  await user.type(screen.getByRole('searchbox'), 'غیرواقعی')
  const empty = await screen.findByText(/کالایی پیدا نشد/)
  await user.click(screen.getByRole('main'))
  expect(empty).not.toBeInTheDocument()
})

test('a tap still opens the suggestion when the browser blurs before clicking it', async () => {
  const user = userEvent.setup()
  renderApp('/login')
  const input = screen.getByRole('searchbox')
  await user.type(input, 'هدفون')
  const panel = await screen.findByRole('region', { name: 'پیشنهادهای جستجو' })
  const link = await within(panel).findByRole('link', { name: /هدفون/ })
  fireEvent.pointerDown(link, { pointerType: 'touch' })
  fireEvent.blur(input, { relatedTarget: null })
  expect(link).toBeInTheDocument()
  fireEvent.click(link)
  expect(await screen.findByRole('heading', { name: 'هدفون بی‌سیم' })).toBeInTheDocument()
})
