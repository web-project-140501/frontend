import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { setCurrentUserId } from '@/shared/utils/session'
import { renderApp } from '../renderApp'

test('keeps invalid prices and stock visible instead of saving different numbers', async () => {
  const user = userEvent.setup()
  setCurrentUserId('seller-ava')
  renderApp('/seller/products/new')
  await user.type(await screen.findByLabelText('عنوان کالا'), 'مانتو')
  await user.type(screen.getByLabelText('توضیحات کالا'), 'نخی')
  await user.type(screen.getByLabelText('نام گونه'), 'آبی')
  const price = screen.getByLabelText('قیمت فروش (تومان)')
  const original = screen.getByLabelText('قیمت قبل تخفیف (اختیاری)')
  const stock = screen.getByLabelText('موجودی')
  await user.type(price, '-۱۲۵')
  await user.type(original, '۴x۰۰')
  await user.clear(stock)
  await user.type(stock, '۱٫۵')
  await user.click(screen.getByRole('button', { name: 'ثبت کالا' }))
  for (const field of [price, original, stock]) expect(field).toBeInvalid()
  await user.clear(price)
  await user.type(price, '١٢٥')
  await user.clear(original)
  await user.clear(stock)
  await user.type(stock, '۰')
  await user.click(screen.getByRole('button', { name: 'ثبت کالا' }))
  expect(await screen.findByText('مانتو')).toBeInTheDocument()
})
