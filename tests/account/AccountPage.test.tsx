import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { getCurrentUser, loginDemo } from '@/features/auth/api/authApi'
import { renderApp } from '../renderApp'

test('changes the name, but not to an empty one, and opens the addresses', async () => {
  const user = userEvent.setup()
  await loginDemo('customer')
  renderApp('/account')
  const name = await screen.findByLabelText('نام و نام خانوادگی')
  expect(name).toHaveValue('نگار صالحی')
  expect(screen.getByLabelText(/ایمیل/)).toBeDisabled()

  await user.clear(name)
  await user.click(screen.getByRole('button', { name: 'ذخیره' }))
  expect(await screen.findByText('نامتان را بنویسید.')).toBeInTheDocument()

  await user.type(name, 'نگار احمدی')
  await user.click(screen.getByRole('button', { name: 'ذخیره' }))
  expect(await screen.findByText('تغییرها ذخیره شد.')).toBeInTheDocument()
  expect(await getCurrentUser()).toMatchObject({ name: 'نگار احمدی' })

  // The sample account still works.
  await expect(loginDemo('customer')).resolves.toMatchObject({ name: 'نگار احمدی' })
  await user.click(screen.getByRole('link', { name: 'نشانی‌ها' }))
  expect(await screen.findByRole('heading', { name: 'نشانی‌ها' })).toBeInTheDocument()
})
