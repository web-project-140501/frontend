import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

test('all products are reachable through the list pages from the menu', async () => {
  const user = userEvent.setup()
  renderApp()
  await user.click(screen.getByRole('link', { name: 'کالاها' }))
  expect(await screen.findByRole('heading', { name: 'کالاها' })).toBeInTheDocument()
  const main = within(screen.getByRole('main'))
  expect(await main.findAllByRole('article')).toHaveLength(8)
  for (const item of testProducts.slice(0, 8))
    expect(main.getByRole('link', { name: item.title })).toBeInTheDocument()
  await user.click(main.getByRole('button', { name: 'صفحهٔ بعدی' }))
  await main.findByRole('link', { name: testProducts[8].title })
  expect(main.getAllByRole('article')).toHaveLength(4)
  for (const item of testProducts.slice(8))
    expect(main.getByRole('link', { name: item.title })).toBeInTheDocument()
})

test('uses the header search and resets an empty result', async () => {
  const user = userEvent.setup()
  renderApp()
  await user.type(screen.getByRole('searchbox', { name: 'جستجوی کالا' }), 'تی شرت{Enter}')
  await screen.findByRole('link', { name: 'تی‌شرت نخی' })
  expect(screen.getAllByRole('article')).toHaveLength(1)
  await user.type(screen.getByRole('searchbox', { name: 'جستجوی کالا' }), 'کالای خیالی{Enter}')
  await user.click(await screen.findByRole('button', { name: 'نمایش همهٔ کالاها' }))
  expect(await screen.findAllByRole('article')).toHaveLength(8)
})

test('restores combined filters, handles a stale page and changes ordering', async () => {
  const user = userEvent.setup()
  renderApp('/products?category=home&min=690000&max=5180000&order=-price&page=88')
  const cards = await screen.findAllByRole('article')
  expect(within(cards[0]).getByRole('link')).toHaveTextContent('قهوه‌ساز')
  await user.selectOptions(screen.getByLabelText('مرتب‌سازی'), 'price')
  expect(within(screen.getAllByRole('article')[0]).getByRole('link')).toHaveTextContent('ماگ')
})

test('removes one active filter at a time or clears all', async () => {
  const user = userEvent.setup()
  renderApp('/products?category=home&q=ماگ&min=500000')
  expect(await screen.findAllByRole('article')).toHaveLength(1)
  await user.click(screen.getByRole('button', { name: /حذف فیلتر ماگ/ }))
  expect(screen.getByLabelText('نام کالا')).toHaveValue('')
  expect(screen.getByLabelText('لوازم خانه')).toBeChecked()
  await user.click(screen.getByRole('button', { name: 'پاک کردن همه' }))
  expect(screen.getByLabelText('همهٔ دسته‌ها')).toBeChecked()
  expect(screen.getByLabelText('حداقل قیمت (تومان)')).toHaveValue('')
})

test('filters as the shopper types, keeping focus and a category chosen mid-edit', async () => {
  const user = userEvent.setup()
  renderApp('/products?page=2&compare=phone&compare=mugs')
  const input = await screen.findByLabelText('نام کالا')
  await user.type(input, 'ما')
  await user.click(screen.getByLabelText('لوازم خانه'))
  await user.type(input, 'گ')
  await screen.findByRole('button', { name: /حذف فیلتر ماگ/ })
  expect(input).toHaveFocus()
  expect(screen.getByLabelText('لوازم خانه')).toBeChecked()
  await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1))
  const link = screen.getByRole('link', { name: 'مقایسه' })
  expect(link.getAttribute('href')).toContain('compare=phone&compare=mugs')
  expect(link.getAttribute('href')).not.toContain('page=')
})
