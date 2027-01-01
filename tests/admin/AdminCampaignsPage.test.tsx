import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

beforeEach(() => {
  setCurrentUserId('admin-1')
  writeStorage('campaigns', [])
  writeStorage('admin_events', [])
})

test('admin creates and edits a seller campaign and sees both entries in history', async () => {
  const user = userEvent.setup()
  renderApp('/admin/campaigns')

  expect(await screen.findByText('کمپینی پیدا نشد')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'ساخت کمپین' }))
  const createDialog = within(screen.getByRole('dialog', { name: 'ساخت کمپین جدید' }))

  await user.type(createDialog.getByLabelText('عنوان کمپین'), 'فروش ویژه آوا')
  await user.type(createDialog.getByLabelText('درصد تخفیف (۱ تا ۹۹)'), '۱۵')
  await user.click(createDialog.getByRole('radio', { name: 'فروشنده' }))
  await user.selectOptions(createDialog.getByRole('combobox', { name: 'فروشنده' }), 'seller-ava')

  await user.click(createDialog.getByRole('button', { name: 'تاریخ شروع' }))
  await user.click(
    within(createDialog.getByRole('dialog', { name: 'تاریخ شروع' })).getByRole('button', {
      name: 'امروز',
    }),
  )
  await user.click(createDialog.getByRole('button', { name: 'تاریخ پایان' }))
  await user.click(
    within(createDialog.getByRole('dialog', { name: 'تاریخ پایان' })).getByRole('button', {
      name: 'امروز',
    }),
  )

  await user.type(createDialog.getByLabelText('دلیل تغییر'), 'همکاری با فروشگاه آوا')
  await user.click(createDialog.getByRole('button', { name: 'ساخت کمپین' }))

  const table = within(await screen.findByRole('table'))
  expect(table.getByText('فروش ویژه آوا')).toBeInTheDocument()
  expect(table.getByText('فروشنده: فروشگاه آوا')).toBeInTheDocument()
  expect(table.getByText('در حال اجرا')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'ویرایش کمپین فروش ویژه آوا' }))
  const editDialog = within(screen.getByRole('dialog', { name: 'ویرایش کمپین «فروش ویژه آوا»' }))
  const titleInput = editDialog.getByLabelText('عنوان کمپین')
  await user.clear(titleInput)
  await user.type(titleInput, 'هفته صوتی')
  await user.click(editDialog.getByRole('radio', { name: 'دسته‌بندی' }))
  await user.selectOptions(editDialog.getByRole('combobox', { name: 'دسته‌بندی' }), 'audio')
  await user.type(editDialog.getByLabelText('دلیل تغییر'), 'اصلاح هدف کمپین')
  await user.click(editDialog.getByRole('button', { name: 'ذخیرهٔ تغییرات' }))

  expect(await screen.findByText('هفته صوتی')).toBeInTheDocument()
  expect(within(screen.getByRole('table')).getByText('دسته‌بندی: صوتی')).toBeInTheDocument()

  await user.selectOptions(screen.getByRole('combobox', { name: 'وضعیت' }), 'ended')
  expect(await screen.findByText('کمپینی پیدا نشد')).toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'تاریخچهٔ تغییرها' }))
  expect(await screen.findByText('ساخت کمپین «فروش ویژه آوا»')).toBeInTheDocument()
  expect(screen.getByText('ویرایش کمپین «هفته صوتی»')).toBeInTheDocument()
})

test('admin overview page links to discount codes and campaigns', async () => {
  renderApp('/admin')

  expect(await screen.findByRole('link', { name: 'مدیریت کدهای تخفیف' })).toHaveAttribute(
    'href',
    '/admin/discounts',
  )
  expect(screen.getByRole('link', { name: 'مدیریت کمپین‌ها' })).toHaveAttribute(
    'href',
    '/admin/campaigns',
  )
})

test('a campaign percentage cannot contain a comma', async () => {
  const user = userEvent.setup()
  renderApp('/admin/campaigns')
  await user.click(await screen.findByRole('button', { name: 'ساخت کمپین' }))
  const dialog = within(screen.getByRole('dialog'))
  await user.type(dialog.getByLabelText('درصد تخفیف (۱ تا ۹۹)'), '۱,۵')
  await user.click(dialog.getByRole('button', { name: 'ساخت کمپین' }))
  expect(dialog.getByText(/درصد تخفیف باید عدد صحیح/)).toBeInTheDocument()
})
