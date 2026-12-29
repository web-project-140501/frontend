import type {
  AdminEvent,
  Notification,
  ProductReport,
  Question,
  Review,
  Ticket,
} from '@/shared/types/models'

export const mockReviews: Review[] = [
  {
    id: 'review-1',
    product_id: 'lucky-mug',
    user_id: 'customer-1',
    user_name: 'نگار صالحی',
    rating: 4,
    text: 'خوش‌دست و محکم است، ولی رنگش کمی با عکس فرق دارد.',
    created_at: '2026-12-18T10:00:00Z',
  },
  {
    id: 'review-2',
    product_id: 'cmf-buds',
    user_id: 'customer-1',
    user_name: 'نگار صالحی',
    rating: 5,
    text: 'صدای خوبی دارد و راحت در گوش می‌ماند.',
    created_at: '2026-12-20T10:00:00Z',
  },
  {
    id: 'review-3',
    product_id: 'poco-m7',
    user_id: 'customer-1',
    user_name: 'نگار صالحی',
    rating: 4,
    text: 'صفحهٔ بزرگ و باتری خوبی دارد، ولی کمی سنگین است.',
    created_at: '2026-12-21T10:00:00Z',
  },
  {
    id: 'review-4',
    product_id: 'bynet-hoodie',
    user_id: 'customer-1',
    user_name: 'نگار صالحی',
    rating: 3,
    text: 'گرم است، ولی یک سایز بزرگ‌تر از انتظارم بود.',
    created_at: '2026-12-22T10:00:00Z',
  },
]

// The second question has no answer yet.
export const mockQuestions: Question[] = [
  {
    id: 'question-1',
    product_id: 'cmf-buds',
    user_id: 'customer-1',
    user_name: 'نگار صالحی',
    text: 'هم‌زمان به گوشی و لپ‌تاپ وصل می‌شود؟',
    answer: 'بله، به دو دستگاه هم‌زمان وصل می‌شود.',
    created_at: '2026-11-20T10:00:00Z',
  },
  {
    id: 'question-2',
    product_id: 'bynet-hoodie',
    user_id: 'customer-1',
    user_name: 'نگار صالحی',
    text: 'قد هودی در سایز L چند سانتی‌متر است؟',
    answer: null,
    created_at: '2026-12-21T10:00:00Z',
  },
]

export const mockProductReports: ProductReport[] = [
  {
    id: 'report-1',
    product_id: 'jbl-go-5',
    user_id: 'customer-1',
    reason: 'توضیح کالا با عکس یکی نیست.',
    is_resolved: false,
    created_at: '2026-12-20T10:00:00Z',
  },
]

export const mockTickets: Ticket[] = [
  {
    id: 'ticket-1',
    user_id: 'customer-1',
    order_id: 'order-1',
    subject: 'زمان رسیدن بستهٔ دوم',
    status: 'open',
    messages: [
      {
        id: 'message-1',
        user_id: 'customer-1',
        user_name: 'نگار صالحی',
        text: 'بستهٔ دوم چه روزی می‌رسد؟',
        created_at: '2026-12-18T10:00:00Z',
      },
      {
        id: 'message-2',
        user_id: 'seller-digino',
        user_name: 'دیجینو',
        text: 'بسته ارسال شده و تا سه روز دیگر می‌رسد.',
        created_at: '2026-12-18T12:00:00Z',
      },
    ],
    created_at: '2026-12-18T10:00:00Z',
  },
]

export const mockNotifications: Notification[] = [
  {
    id: 'notification-1',
    user_id: 'customer-1',
    kind: 'order',
    text: 'بستهٔ دیجینو ارسال شد.',
    is_read: false,
    created_at: '2026-12-16T09:00:00Z',
  },
  {
    id: 'notification-2',
    user_id: 'customer-1',
    kind: 'order',
    text: 'بستهٔ فروشگاه آوا تحویل شد.',
    is_read: true,
    created_at: '2026-12-17T15:20:00Z',
  },
  {
    id: 'notification-3',
    user_id: 'seller-ava',
    kind: 'stock',
    text: 'از هودی مردانهٔ باینت، طوسی روشن سایز L فقط یک عدد مانده است.',
    is_read: false,
    created_at: '2026-12-22T08:00:00Z',
  },
]

export const mockAdminEvents: AdminEvent[] = [
  {
    id: 'event-1',
    admin_id: 'admin-1',
    action: 'ساخت کد تخفیف YALDA10',
    reason: 'تخفیف شب یلدا',
    created_at: '2026-12-10T08:00:00Z',
  },
]
