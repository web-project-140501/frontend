import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { setCurrentUserId } from '@/shared/utils/session'
import { renderApp } from '../renderApp'

test('seller creates a product and it appears in the seller list and home page', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-ava')

  renderApp('/seller/products/new')

  await user.type(await screen.findByLabelText('عنوان کالا'), 'لامپ هوشمند آوا')
  await user.type(screen.getByLabelText('توضیحات کالا'), 'لامپ کم‌مصرف با تنظیم رنگ')
  await user.type(screen.getByLabelText('نام گونه'), 'آفتابی')
  await user.type(screen.getByLabelText('قیمت فروش (تومان)'), '۵۵۰۰۰۰')
  await user.clear(screen.getByLabelText('موجودی'))
  await user.type(screen.getByLabelText('موجودی'), '۱۲')
  await user.click(screen.getByRole('button', { name: 'ثبت کالا' }))

  expect(await screen.findByRole('heading', { name: 'کالاهای من' })).toBeInTheDocument()
  expect(screen.getByText('لامپ هوشمند آوا')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'بلوما' }))
  expect(await screen.findByRole('link', { name: 'لامپ هوشمند آوا' })).toBeInTheDocument()
})

test('shows validation errors when submitting an empty product form', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-ava')

  renderApp('/seller/products/new')

  await user.click(await screen.findByRole('button', { name: 'ثبت کالا' }))

  expect(screen.getByText('عنوان کالا را وارد کنید.')).toBeInTheDocument()
  expect(screen.getByText('توضیح کوتاهی دربارهٔ کالا بنویسید.')).toBeInTheDocument()
  expect(screen.getByText('نام گونه را وارد کنید.')).toBeInTheDocument()
})

test('seller edits an existing product', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-digino')

  renderApp('/seller/products')

  await user.click(await screen.findByRole('link', { name: 'ویرایش هدفون بی‌سیم' }))
  const titleInput = await screen.findByLabelText('عنوان کالا')
  await user.clear(titleInput)
  await user.type(titleInput, 'هدفون بی‌سیم پرو')
  await user.click(screen.getByRole('button', { name: 'ذخیرهٔ تغییرها' }))

  expect(await screen.findByRole('heading', { name: 'کالاهای من' })).toBeInTheDocument()
  expect(await screen.findByText('هدفون بی‌سیم پرو')).toBeInTheDocument()
})

test('seller cancels and then confirms deleting a product', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-digino')

  renderApp('/seller/products')

  await user.click(await screen.findByRole('button', { name: 'حذف هدفون بی‌سیم' }))
  expect(screen.getByRole('dialog')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'انصراف' }))
  expect(screen.getByText('هدفون بی‌سیم')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'حذف هدفون بی‌سیم' }))
  await user.click(screen.getByRole('button', { name: 'حذف کالا' }))
  expect(screen.queryByText('هدفون بی‌سیم')).not.toBeInTheDocument()
})
