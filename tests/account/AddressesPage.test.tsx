import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { deleteAddress, getAddresses, updateAddress } from '@/features/account/api/addressesApi'
import { loginDemo } from '@/features/auth/api/authApi'
import { renderApp } from '../renderApp'

beforeEach(async () => {
  await loginDemo('customer')
})

test('edits an address and shows what is wrong with it', async () => {
  const user = userEvent.setup()
  renderApp('/account/addresses')
  await user.click(await screen.findByRole('button', { name: 'ویرایش خانه' }))
  const popup = within(screen.getByRole('dialog', { name: 'ویرایش نشانی' }))
  const city = popup.getByLabelText('شهر')
  expect(city).toHaveValue('تهران')

  await user.clear(city)
  await user.click(popup.getByRole('button', { name: 'ذخیره' }))
  expect(await popup.findByText('شهر را بنویسید.')).toBeInTheDocument()

  await user.type(city, 'ری')
  await user.click(popup.getByRole('button', { name: 'ذخیره' }))
  expect(await screen.findByText(/تهران، ری/)).toBeInTheDocument()
  expect(await getAddresses()).toHaveLength(1)
})

test('deletes an address only after a confirmation', async () => {
  const user = userEvent.setup()
  renderApp('/account/addresses')
  await user.click(await screen.findByRole('button', { name: 'حذف خانه' }))
  await user.click(screen.getByRole('button', { name: 'انصراف' }))
  expect(await getAddresses()).toHaveLength(1)

  await user.click(screen.getByRole('button', { name: 'حذف خانه' }))
  await user.click(screen.getByRole('button', { name: 'حذف' }))
  expect(await screen.findByText(/هنوز نشانی ندارید/)).toBeInTheDocument()
  expect(await getAddresses()).toEqual([])
})

test('does not change the address of another user', async () => {
  const [address] = await getAddresses()
  await loginDemo('seller')

  await expect(updateAddress(address.id, address)).rejects.toThrow(/پیدا نشد/)
  await expect(deleteAddress(address.id)).rejects.toThrow(/پیدا نشد/)
})
