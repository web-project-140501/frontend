import type { Campaign, DiscountCode, Order, ReturnRequest } from '@/shared/types/models'
import { mockAddresses } from './users'

// One order with two sellers: the first package is delivered, the second is on the way.
export const mockOrders: Order[] = [
  {
    id: 'order-1',
    number: '10001',
    user_id: 'customer-1',
    created_at: '2026-12-12T10:00:00Z',
    payment_status: 'paid',
    address: mockAddresses[0],
    discount_code: 'YALDA10',
    items_total: 17176000,
    discount_total: 1717600,
    shipping_total: 150000,
    total: 15608400,
    packages: [
      {
        id: 'package-1',
        seller_id: 'seller-ava',
        seller_name: 'فروشگاه آوا',
        status: 'delivered',
        shipping_method: 'پست پیشتاز',
        shipping_cost: 90000,
        tracking_code: '110022003300',
        items: [
          {
            id: 'order-item-1',
            product_id: 'lucky-mug',
            variant_id: 'lucky-mug-1',
            title: 'ماگ حرارتی لاکی با گرمکن برقی',
            variant_name: 'چند رنگ',
            price: 1079000,
            quantity: 1,
          },
        ],
        history: [
          {
            status: 'pending',
            changed_at: '2026-12-12T10:00:00Z',
            changed_by: 'نگار صالحی',
            note: 'سفارش ثبت شد.',
          },
          {
            status: 'preparing',
            changed_at: '2026-12-13T08:30:00Z',
            changed_by: 'فروشگاه آوا',
            note: 'سفارش در حال بسته‌بندی است.',
          },
          {
            status: 'shipped',
            changed_at: '2026-12-14T12:00:00Z',
            changed_by: 'فروشگاه آوا',
            note: 'بسته به پست تحویل شد.',
          },
          {
            status: 'delivered',
            changed_at: '2026-12-17T15:20:00Z',
            changed_by: 'فروشگاه آوا',
            note: 'بسته به گیرنده رسید.',
          },
        ],
      },
      {
        id: 'package-2',
        seller_id: 'seller-digino',
        seller_name: 'دیجینو',
        status: 'shipped',
        shipping_method: 'پست معمولی',
        shipping_cost: 60000,
        tracking_code: '110022003301',
        items: [
          {
            id: 'order-item-2',
            product_id: 'xiaomi-powerbank',
            variant_id: 'xiaomi-powerbank-1',
            title: 'پاوربانک شیائومی ۳۳ وات',
            variant_name: 'کرم',
            price: 5599000,
            quantity: 2,
          },
          {
            id: 'order-item-3',
            product_id: 'anker-r50i',
            variant_id: 'anker-r50i-1',
            title: 'هدفون بی‌سیم انکر R50i NC',
            variant_name: 'مشکی',
            price: 4899000,
            quantity: 1,
          },
        ],
        history: [
          {
            status: 'pending',
            changed_at: '2026-12-12T10:00:00Z',
            changed_by: 'نگار صالحی',
            note: 'سفارش ثبت شد.',
          },
          {
            status: 'shipped',
            changed_at: '2026-12-16T09:00:00Z',
            changed_by: 'دیجینو',
            note: 'بسته به پست تحویل شد.',
          },
        ],
      },
    ],
  },
]

export const mockReturnRequests: ReturnRequest[] = [
  {
    id: 'return-1',
    user_id: 'customer-1',
    order_id: 'order-1',
    order_item_id: 'order-item-1',
    reason: 'کالا معیوب است',
    description: 'بدنهٔ ماگ ترک دارد.',
    images: [],
    status: 'requested',
    history: [
      {
        status: 'requested',
        changed_at: '2026-12-19T11:00:00Z',
        changed_by: 'نگار صالحی',
        note: 'درخواست بازگشت ثبت شد.',
      },
    ],
    created_at: '2026-12-19T11:00:00Z',
  },
]

// The second code is expired, to test an invalid code.
export const mockDiscountCodes: DiscountCode[] = [
  {
    id: 'discount-1',
    code: 'YALDA10',
    percent: 10,
    min_order_total: 1000000,
    usage_limit: 100,
    used_count: 1,
    expires_at: '2027-12-31T20:00:00Z',
    is_active: true,
  },
  {
    id: 'discount-2',
    code: 'OLD20',
    percent: 20,
    min_order_total: 0,
    usage_limit: 50,
    used_count: 12,
    expires_at: '2026-06-01T20:00:00Z',
    is_active: true,
  },
]

export const mockCampaigns: Campaign[] = [
  {
    id: 'campaign-1',
    title: 'هفتهٔ صوتی',
    percent: 15,
    category_id: 'audio',
    seller_id: null,
    starts_at: '2026-12-20T00:00:00Z',
    ends_at: '2027-02-20T00:00:00Z',
  },
]
