import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { renderApp } from '../renderApp'
import { testProducts } from '../testProducts'

test('keeps a selection across pages and disables only the fifth choice', async () => {
  const user = userEvent.setup()
  renderApp('/products')
  const pick = (i: number) =>
    screen.findByRole('checkbox', { name: 'مقایسهٔ ' + testProducts[i].title })
  for (const i of [0, 1, 2]) await user.click(await pick(i))
  await user.click(screen.getByRole('button', { name: 'صفحهٔ بعدی' }))
  await user.click(await pick(8))
  expect(await pick(9)).toBeDisabled()
  expect(await pick(8)).toBeChecked()
  await user.click(screen.getByRole('button', { name: 'صفحهٔ قبلی' }))
  expect(await pick(0)).toBeChecked()
  await user.click(await pick(1))
  expect(await pick(3)).toBeEnabled()
})

test('the strip removes individual choices and preserves the list query', async () => {
  const user = userEvent.setup()
  renderApp('/products?category=home&compare=phone&compare=mugs')
  const link = await screen.findByRole('link', { name: 'مقایسه' })
  expect(link).toHaveAttribute('href', '/compare?category=home&compare=phone&compare=mugs')
  await user.click(await screen.findByRole('button', { name: 'حذف گوشی هوشمند نوا از مقایسه' }))
  expect(screen.getByRole('button', { name: 'حداقل ۲ کالا' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: 'حذف همه' }))
  expect(screen.queryByRole('region', { name: 'انتخاب‌های مقایسه' })).not.toBeInTheDocument()
})
