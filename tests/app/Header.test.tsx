import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import styles from '@/app/Header.module.css'
import { renderApp } from '../renderApp'

test('shows the account link only while the user is signed in', async () => {
  const user = userEvent.setup()
  renderApp()
  expect(screen.queryByRole('link', { name: 'حساب من' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'ورود' }))
  await user.click(await screen.findByRole('button', { name: 'ورود با حساب مشتری' }))

  expect(await screen.findByRole('link', { name: 'حساب من' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'ورود' })).not.toBeInTheDocument()

  expect(screen.queryByRole('button', { name: 'خروج' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'حساب من' }))
  await user.click(await screen.findByRole('button', { name: 'خروج' }))

  expect(await screen.findByRole('link', { name: 'ورود' })).toBeInTheDocument()
  expect(screen.queryByRole('link', { name: 'حساب من' })).not.toBeInTheDocument()
})

test('restricts the retractable search header to the comparison route', async () => {
  const user = userEvent.setup()
  renderApp('/compare?compare=phone&compare=mugs')
  const header = screen.getByRole('banner')
  expect(header).toHaveClass(styles.comparison)
  await user.click(await screen.findByRole('link', { name: 'افزودن کالا' }))
  await screen.findByRole('heading', { name: 'کالاها' })
  expect(header).not.toHaveClass(styles.comparison)
})
