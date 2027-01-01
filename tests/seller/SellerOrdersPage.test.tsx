import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, test } from 'vitest'
import { login, loginDemo } from '@/features/auth/api/authApi'
import { mockOrders } from '@/shared/mock/orders'
import { mockNotifications } from '@/shared/mock/support'
import type { Notification, Order } from '@/shared/types/models'
import { readStorage, writeStorage } from '@/shared/utils/storage'
import { renderApp } from '../renderApp'

const readOrders = () => readStorage<Order[]>('orders', mockOrders)
const readNotifications = () => readStorage<Notification[]>('notifications', mockNotifications)

beforeEach(async () => {
  await login({ email: 'seller2@example.com', password: 'demo1234' })
})

test('seller sees only their own package, marks it delivered, and notifies the customer', async () => {
  const user = userEvent.setup()
  renderApp('/seller/orders')

  expect(await screen.findByRole('heading', { name: 'سفارش‌های فروشگاه' })).toBeInTheDocument()
  expect(screen.getByText(/پاوربانک شیائومی ۳۳ وات/)).toBeInTheDocument()
  expect(screen.queryByText(/ماگ حرارتی لاکی/)).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'مدیریت بستهٔ سفارش ۱۰۰۰۱' }))
  const dialog = await screen.findByRole('dialog')

  await user.type(within(dialog).getByLabelText('توضیح وضعیت (اختیاری)'), 'بسته به مشتری رسید.')
  await user.click(within(dialog).getByRole('button', { name: 'ثبت وضعیت جدید' }))

  expect(await within(dialog).findByText('دیجینو — بسته به مشتری رسید.')).toBeInTheDocument()
  expect(within(dialog).getByText('تحویل شده', { selector: 'span' })).toBeInTheDocument()

  const storedOrder = readOrders()[0]
  expect(storedOrder.packages[0].status).toBe('delivered')
  expect(storedOrder.packages[1].status).toBe('delivered')
  expect(readNotifications()[0]).toMatchObject({
    user_id: 'customer-1',
    kind: 'order',
    is_read: false,
    text: 'وضعیت بستهٔ دیجینو در سفارش ۱۰۰۰۱ به «تحویل شده» تغییر کرد.',
  })
})

test('cancelling a package requires confirmation dialog', async () => {
  const user = userEvent.setup()
  await loginDemo('seller')
  const pendingOrder: Order = {
    ...structuredClone(mockOrders[0]),
    id: 'order-pending',
    number: '10002',
    created_at: '2026-12-21T10:00:00Z',
    payment_status: 'paid',
    packages: [
      {
        ...structuredClone(mockOrders[0].packages[0]),
        id: 'pkg-pending-ava',
        status: 'pending',
        tracking_code: null,
        history: [
          {
            status: 'pending',
            changed_at: '2026-12-21T10:00:00Z',
            changed_by: 'نگار صالحی',
            note: 'سفارش ثبت شد.',
          },
        ],
      },
    ],
  }
  writeStorage('orders', [pendingOrder])
  renderApp('/seller/orders')

  await user.click(await screen.findByRole('button', { name: 'مدیریت بستهٔ سفارش ۱۰۰۰۲' }))
  const dialog = await screen.findByRole('dialog')

  await user.selectOptions(within(dialog).getByLabelText('وضعیت جدید'), 'cancelled')
  await user.click(within(dialog).getByRole('button', { name: 'ثبت وضعیت جدید' }))

  const confirmDialog = await screen.findByRole('dialog', { name: 'لغو بسته' })
  await user.click(within(confirmDialog).getByRole('button', { name: 'انصراف' }))
  expect(readOrders()[0].packages[0].status).toBe('pending')

  const reopened = await screen.findByRole('dialog')
  await user.click(within(reopened).getByRole('button', { name: 'ثبت وضعیت جدید' }))
  const confirmAgain = await screen.findByRole('dialog', { name: 'لغو بسته' })
  await user.click(within(confirmAgain).getByRole('button', { name: 'لغو بسته' }))

  const updatedDialog = await screen.findByRole('dialog', { name: 'بستهٔ سفارش ۱۰۰۰۲' })
  expect(
    await within(updatedDialog).findByText('لغو شده', { selector: 'span' }),
  ).toBeInTheDocument()
  expect(readOrders()[0].packages[0].status).toBe('cancelled')
})

test('unpaid orders are shown as read-only and cannot change status', async () => {
  const user = userEvent.setup()
  await loginDemo('seller')
  const unpaidOrder: Order = {
    ...structuredClone(mockOrders[0]),
    id: 'order-unpaid',
    number: '10003',
    payment_status: 'pending',
    packages: [
      {
        ...structuredClone(mockOrders[0].packages[0]),
        id: 'pkg-unpaid-ava',
        status: 'pending',
      },
    ],
  }
  writeStorage('orders', [unpaidOrder])
  renderApp('/seller/orders')

  await user.click(await screen.findByRole('button', { name: 'مشاهده بستهٔ سفارش ۱۰۰۰۳' }))
  const dialog = await screen.findByRole('dialog')

  expect(
    within(dialog).getByText('این سفارش هنوز پرداخت نشده است و امکان تغییر وضعیت بسته وجود ندارد.'),
  ).toBeInTheDocument()
  expect(within(dialog).queryByLabelText('وضعیت جدید')).not.toBeInTheDocument()
})

test('filtering by a status with no matches shows the empty state', async () => {
  const user = userEvent.setup()
  renderApp('/seller/orders')

  await user.selectOptions(await screen.findByLabelText('وضعیت بسته'), 'cancelled')
  expect(await screen.findByText('بسته‌ای پیدا نشد')).toBeInTheDocument()
})
