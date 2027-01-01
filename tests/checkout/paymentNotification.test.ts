import { beforeEach, expect, test } from 'vitest'
import { loginDemo } from '@/features/auth/api/authApi'
import { addToCart } from '@/features/cart/api/cartApi'
import { createOrder, payOrder } from '@/features/checkout/api/checkoutApi'
import { mockNotifications } from '@/shared/mock/support'
import type { Notification } from '@/shared/types/models'
import { readStorage } from '@/shared/utils/storage'

const readNotifications = () => readStorage<Notification[]>('notifications', mockNotifications)

beforeEach(async () => {
  await loginDemo('customer')
  await addToCart('headphone-2')
})

test('only a successful payment notifies the customer, and keeps the older notifications', async () => {
  const order = await createOrder({
    address_id: 'address-1',
    shipping_method: 'regular',
    discount_code: null,
  })
  await payOrder(order.id, false)
  expect(readNotifications()).toEqual(mockNotifications)

  await payOrder(order.id, true)
  const [added, ...older] = readNotifications()
  expect(added).toMatchObject({
    user_id: 'customer-1',
    kind: 'order',
    text: 'پرداخت سفارش ۱۰۰۰۲ انجام شد.',
    is_read: false,
  })
  expect(older).toEqual(mockNotifications)
})
