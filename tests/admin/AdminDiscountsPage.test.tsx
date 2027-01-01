import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { addToCart } from '@/features/cart/api/cartApi'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

beforeEach(() => {
  setCurrentUserId('admin-1')
  writeStorage('discount_codes', [])
  writeStorage('admin_events', [])
})

test('admin creates a discount code, logs history, and customer applies it in checkout (G3)', async () => {
  const user = userEvent.setup()
  const { unmount } = renderApp('/admin/discounts')

  expect(await screen.findByText('کد تخفیفی پیدا نشد')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'ساخت کد تخفیف' }))
  const dialog = within(screen.getByRole('dialog', { name: 'ساخت کد تخفیف جدید' }))

  await user.type(dialog.getByLabelText('کد تخفیف'), 'new10')
  await user.type(dialog.getByLabelText('درصد تخفیف (۱ تا ۹۹)'), '۱۰')
  await user.clear(dialog.getByLabelText('حداقل مبلغ سفارش (تومان)'))
  await user.type(dialog.getByLabelText('حداقل مبلغ سفارش (تومان)'), '1000000')
  await user.type(dialog.getByLabelText('سقف استفاده'), '5')

  await user.click(dialog.getByRole('button', { name: 'تاریخ انقضا' }))
  await user.click(
    within(dialog.getByRole('dialog', { name: 'تاریخ انقضا' })).getByRole('button', {
      name: 'امروز',
    }),
  )

  await user.type(dialog.getByLabelText('دلیل تغییر'), 'جشنواره آغاز سال')
  await user.click(dialog.getByRole('button', { name: 'ساخت کد تخفیف' }))

  expect(await screen.findByText('NEW10')).toBeInTheDocument()
  expect(within(screen.getByRole('table')).getByText('فعال')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'تاریخچهٔ تغییرها' }))
  expect(await screen.findByText('ساخت کد تخفیف NEW10')).toBeInTheDocument()
  expect(screen.getByText('جشنواره آغاز سال')).toBeInTheDocument()
  unmount()

  // Customer signs in and applies the admin-created code in checkout.
  setCurrentUserId('customer-1')
  await addToCart('headphone-2', 2)
  renderApp('/checkout')

  await user.click(await screen.findByRole('button', { name: 'ادامه به پرداخت' }))
  const summary = within(screen.getByRole('region', { name: 'خلاصهٔ سفارش' }))
  const codeInput = screen.getByRole('textbox', { name: 'کد تخفیف' })
  await user.type(codeInput, 'new10{Enter}')

  // 8,800,000 - 10% (880,000) = 7,920,000 (free regular shipping above 2,000,000).
  expect(await summary.findByText('۷٬۹۲۰٬۰۰۰')).toBeInTheDocument()
})

test('admin edits a code and deactivates it with destructive reason confirmation', async () => {
  const user = userEvent.setup()
  writeStorage('discount_codes', [
    {
      id: 'd-1',
      code: 'YALDA10',
      percent: 10,
      min_order_total: 1000000,
      usage_limit: 5,
      used_count: 2,
      expires_at: '2099-12-31T20:00:00Z',
      is_active: true,
    },
  ])

  renderApp('/admin/discounts')

  await user.click(await screen.findByRole('button', { name: 'ویرایش کد YALDA10' }))
  const editDialog = within(screen.getByRole('dialog', { name: 'ویرایش کد تخفیف YALDA10' }))
  expect(editDialog.queryByRole('checkbox', { name: 'کد تخفیف فعال باشد' })).not.toBeInTheDocument()
  const limitInput = editDialog.getByLabelText('سقف استفاده')
  await user.clear(limitInput)
  await user.type(limitInput, '1')
  await user.type(editDialog.getByLabelText('دلیل تغییر'), 'کاهش سقف')
  await user.click(editDialog.getByRole('button', { name: 'ذخیرهٔ تغییرات' }))

  expect(await editDialog.findByText(/کمتر از تعداد استفاده شده/)).toBeInTheDocument()

  await user.clear(limitInput)
  await user.type(limitInput, '8')
  await user.click(editDialog.getByRole('button', { name: 'ذخیرهٔ تغییرات' }))

  expect(await screen.findByText('۲ از ۸')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'غیرفعال‌سازی کد YALDA10' }))
  const confirmDialog = within(screen.getByRole('dialog', { name: 'غیرفعال‌سازی کد YALDA10' }))
  await user.type(confirmDialog.getByLabelText('دلیل غیرفعال‌سازی'), 'پایان کمپین')
  await user.click(confirmDialog.getByRole('button', { name: 'غیرفعال‌سازی' }))

  expect(await within(screen.getByRole('table')).findByText('غیرفعال')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'تاریخچهٔ تغییرها' }))
  expect(await screen.findByText('غیرفعال‌سازی کد تخفیف YALDA10')).toBeInTheDocument()
  expect(screen.getByText('پایان کمپین')).toBeInTheDocument()
})

test('rejects malformed numbers instead of silently changing the discount', async () => {
  const user = userEvent.setup()
  renderApp('/admin/discounts')
  await user.click(await screen.findByRole('button', { name: 'ساخت کد تخفیف' }))
  const dialog = within(screen.getByRole('dialog'))
  await user.type(dialog.getByLabelText('درصد تخفیف (۱ تا ۹۹)'), '۲,۵')
  await user.type(dialog.getByLabelText('سقف استفاده'), '1٬2')
  const minimum = dialog.getByLabelText('حداقل مبلغ سفارش (تومان)')
  await user.clear(minimum)
  await user.type(minimum, '۱٬۰۰۰٬۰۰۰')
  await user.click(dialog.getByRole('button', { name: 'ساخت کد تخفیف' }))
  expect(dialog.getByText(/درصد تخفیف باید عدد صحیح/)).toBeInTheDocument()
  expect(dialog.getByText(/سقف استفاده باید حداقل/)).toBeInTheDocument()
  expect(minimum).not.toHaveAttribute('aria-invalid', 'true')
})
