import { beforeEach, describe, expect, test } from 'vitest'
import { login, loginDemo } from '@/features/auth/api/authApi'
import {
  getSellerOrders,
  getSellerReturns,
  getSellerSalesReport,
  updateSellerPackageStatus,
} from '@/features/seller/api/sellerOrdersApi'
import { mockOrders, mockReturnRequests } from '@/shared/mock/orders'
import { mockNotifications } from '@/shared/mock/support'
import type { Notification, Order, ReturnRequest } from '@/shared/types/models'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const readOrders = () => readStorage<Order[]>('orders', mockOrders)
const readNotifications = () => readStorage<Notification[]>('notifications', mockNotifications)

async function loginSecondSeller() {
  await login({ email: 'seller2@example.com', password: 'demo1234' })
}

function makeOrder(overrides: Partial<Order> = {}): Order {
  return {
    ...structuredClone(mockOrders[0]),
    id: 'order-2',
    number: '10002',
    created_at: '2026-12-20T10:00:00Z',
    payment_status: 'paid',
    packages: [
      {
        ...structuredClone(mockOrders[0].packages[0]),
        id: 'pkg-2-ava',
        status: 'pending',
        tracking_code: null,
        history: [
          {
            status: 'pending',
            changed_at: '2026-12-20T10:00:00Z',
            changed_by: 'نگار صالحی',
            note: 'سفارش ثبت شد.',
          },
        ],
      },
      {
        ...structuredClone(mockOrders[0].packages[1]),
        id: 'pkg-2-digino',
        status: 'pending',
        tracking_code: null,
        history: [
          {
            status: 'pending',
            changed_at: '2026-12-20T10:00:00Z',
            changed_by: 'نگار صالحی',
            note: 'سفارش ثبت شد.',
          },
        ],
      },
    ],
    ...overrides,
  }
}

beforeEach(async () => {
  await loginDemo('seller')
})

describe('getSellerOrders', () => {
  test('returns only the signed-in seller package from a multi-seller order', async () => {
    const avaOrders = await getSellerOrders()
    expect(avaOrders.count).toBe(1)
    expect(avaOrders.results[0].package.id).toBe('package-1')
    expect(avaOrders.results[0].package.seller_id).toBe('seller-ava')

    await loginSecondSeller()
    const diginoOrders = await getSellerOrders()
    expect(diginoOrders.count).toBe(1)
    expect(diginoOrders.results[0].package.id).toBe('package-2')
    expect(diginoOrders.results[0].package.seller_id).toBe('seller-digino')
  })

  test('filters packages by status and rejects non-seller users', async () => {
    expect((await getSellerOrders({ status: 'shipped' })).count).toBe(0)
    expect((await getSellerOrders({ status: 'delivered' })).count).toBe(1)

    await loginDemo('customer')
    await expect(getSellerOrders()).rejects.toThrow('فقط فروشنده')
  })
})

describe('updateSellerPackageStatus', () => {
  test('updates only the seller package, preserves tracking code, and notifies the customer', async () => {
    const order = makeOrder()
    writeStorage('orders', [order])

    await loginSecondSeller()
    const shipped = await updateSellerPackageStatus({
      order_id: order.id,
      package_id: 'pkg-2-digino',
      status: 'shipped',
      tracking_code: '9988776655',
    })
    expect(shipped.package.status).toBe('shipped')
    expect(shipped.package.tracking_code).toBe('9988776655')
    expect(shipped.package.history.at(-1)?.note).toBe('بسته ارسال شد.')

    const delivered = await updateSellerPackageStatus({
      order_id: order.id,
      package_id: 'pkg-2-digino',
      status: 'delivered',
      note: 'تحویل در محل مشتری.',
    })
    expect(delivered.package.status).toBe('delivered')
    expect(delivered.package.tracking_code).toBe('9988776655')
    expect(delivered.package.history.at(-1)?.note).toBe('تحویل در محل مشتری.')

    const storedOrder = readOrders()[0]
    expect(storedOrder.packages[0]).toEqual(order.packages[0])
    expect(storedOrder.packages[1].status).toBe('delivered')

    const [latest, previous, ...older] = readNotifications()
    expect(latest).toMatchObject({
      user_id: 'customer-1',
      kind: 'order',
      is_read: false,
      text: 'وضعیت بستهٔ دیجینو در سفارش ۱۰۰۰۲ به «تحویل شده» تغییر کرد.',
    })
    expect(previous).toMatchObject({
      user_id: 'customer-1',
      kind: 'order',
      is_read: false,
      text: 'وضعیت بستهٔ دیجینو در سفارش ۱۰۰۰۲ به «ارسال شده» تغییر کرد.',
    })
    expect(older).toEqual(mockNotifications)
  })

  test('blocks invalid transitions, other sellers packages, and unpaid orders', async () => {
    const unpaid = makeOrder({ id: 'order-unpaid', payment_status: 'pending' })
    writeStorage('orders', [...mockOrders, unpaid])

    // Already delivered package for seller-ava.
    await expect(
      updateSellerPackageStatus({
        order_id: 'order-1',
        package_id: 'package-1',
        status: 'shipped',
      }),
    ).rejects.toThrow('مجاز نیست')

    // Trying to modify seller-digino package as seller-ava.
    await expect(
      updateSellerPackageStatus({
        order_id: 'order-1',
        package_id: 'package-2',
        status: 'delivered',
      }),
    ).rejects.toThrow('فروشگاه خود')

    // Unpaid order cannot change status.
    await expect(
      updateSellerPackageStatus({
        order_id: unpaid.id,
        package_id: 'pkg-2-ava',
        status: 'preparing',
      }),
    ).rejects.toThrow('پرداخت')

    // Backward transition from shipped -> preparing is blocked.
    await loginSecondSeller()
    await expect(
      updateSellerPackageStatus({
        order_id: 'order-1',
        package_id: 'package-2',
        status: 'preparing',
      }),
    ).rejects.toThrow('مجاز نیست')
  })
})

describe('getSellerSalesReport', () => {
  test('counts only paid non-cancelled seller packages and reports low-stock variants', async () => {
    const unpaid = makeOrder({ id: 'order-unpaid', number: '10002', payment_status: 'pending' })
    const cancelled = makeOrder({
      id: 'order-cancelled',
      number: '10003',
      created_at: '2026-12-22T10:00:00Z',
      payment_status: 'paid',
      packages: [
        {
          ...structuredClone(mockOrders[0].packages[0]),
          id: 'pkg-cancelled-ava',
          status: 'cancelled',
        },
      ],
    })
    writeStorage('orders', [mockOrders[0], unpaid, cancelled])

    const report = await getSellerSalesReport()
    expect(report.sales_total).toBe(1079000)
    expect(report.shipping_total).toBe(90000)
    expect(report.package_count).toBe(1)
    expect(report.units_sold).toBe(1)
    expect(report.pending_count).toBe(0)
    expect(report.daily_sales).toHaveLength(1)

    // testProducts for seller-ava has 6 variants with stock <= 3, sorted ascending.
    expect(report.low_stock_variants.map((item) => item.variant_id)).toEqual([
      'tshirt-3',
      'coffee-maker-1',
      'hoodie-2',
      'lamp-1',
      'shoes-3',
      'shoes-2',
    ])
    expect(report.low_stock_count).toBe(6)
  })
})

describe('getSellerReturns', () => {
  test('returns only requests matching the current seller order items', async () => {
    const diginoReturn: ReturnRequest = {
      id: 'return-2',
      user_id: 'customer-1',
      order_id: 'order-1',
      order_item_id: 'order-item-2',
      reason: 'مغایرت رنگ',
      description: 'رنگ کالا متفاوت بود.',
      images: [],
      status: 'approved',
      history: [
        {
          status: 'approved',
          changed_at: '2026-12-20T12:00:00Z',
          changed_by: 'دیجینو',
          note: 'درخواست تأیید شد.',
        },
      ],
      created_at: '2026-12-20T12:00:00Z',
    }
    writeStorage('return_requests', [...mockReturnRequests, diginoReturn])

    const avaReturns = await getSellerReturns()
    expect(avaReturns.count).toBe(1)
    expect(avaReturns.results[0].id).toBe('return-1')
    expect(avaReturns.results[0].product_title).toBe('ماگ حرارتی لاکی با گرمکن برقی')

    await loginSecondSeller()
    const diginoReturns = await getSellerReturns()
    expect(diginoReturns.count).toBe(1)
    expect(diginoReturns.results[0].id).toBe('return-2')
  })
})
