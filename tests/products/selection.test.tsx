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
