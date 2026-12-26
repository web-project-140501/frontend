import type { Address, SellerApplication, User } from '@/shared/types/models'

// Demo accounts only. Never put a real password here.
export type MockUser = User & { password: string }

export const mockUsers: MockUser[] = [
  {
    id: 'customer-1',
    name: 'نگار صالحی',
    email: 'customer@example.com',
    password: 'demo1234',
    role: 'customer',
    is_active: true,
  },
  {
    id: 'seller-ava',
    name: 'کاوه رستمی',
    email: 'seller@example.com',
    password: 'demo1234',
    role: 'seller',
    is_active: true,
  },
  {
    id: 'seller-digino',
    name: 'لیلا مرادی',
    email: 'seller2@example.com',
    password: 'demo1234',
    role: 'seller',
    is_active: true,
  },
  {
    id: 'admin-1',
    name: 'مدیر فروشگاه',
    email: 'admin@example.com',
    password: 'demo1234',
    role: 'admin',
    is_active: true,
  },
]

export const mockAddresses: Address[] = [
  {
    id: 'address-1',
    user_id: 'customer-1',
    title: 'خانه',
    receiver_name: 'نگار صالحی',
    phone: '09120000000',
    province: 'تهران',
    city: 'تهران',
    street: 'خیابان نمونه، کوچهٔ اول، پلاک ۱۲',
    postal_code: '1234567890',
  },
]

export const mockSellerApplications: SellerApplication[] = [
  {
    id: 'application-1',
    user_id: 'customer-1',
    shop_name: 'گجت نگار',
    description: 'فروش لوازم جانبی گوشی',
    status: 'pending',
    reason: '',
    created_at: '2026-12-23T09:00:00Z',
  },
]
