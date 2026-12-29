import { expect, test } from 'vitest'
import { getProducts } from '@/features/products/api/productsApi'
import {
  createSellerProduct,
  deleteSellerProduct,
  getSellerProduct,
  getSellerProducts,
  updateSellerProduct,
} from '@/features/seller/api/sellerProductsApi'
import { setCurrentUserId } from '@/shared/utils/session'
import { writeStorage } from '@/shared/utils/storage'

test('returns only products owned by the signed-in seller', async () => {
  setCurrentUserId('seller-ava')

  const page = await getSellerProducts({ page_size: 20 })

  expect(page.count).toBeGreaterThan(0)
  expect(page.results.every((product) => product.seller_id === 'seller-ava')).toBe(true)
})

test('rejects invalid product fields and variant pricing', async () => {
  setCurrentUserId('seller-ava')

  await expect(
    createSellerProduct({
      title: '   ',
      description: '',
      category_id: 'unknown',
      colors: [],
      variants: [{ name: '', price: -10, original_price: 5, stock: -1 }],
    }),
  ).rejects.toMatchObject({
    fieldErrors: {
      title: expect.any(String),
      description: expect.any(String),
      category_id: expect.any(String),
      'variants.0.name': expect.any(String),
      'variants.0.price': expect.any(String),
      'variants.0.stock': expect.any(String),
    },
  })
})

test('creates a product with placeholder image fallback and approved shop name', async () => {
  setCurrentUserId('customer-1')
  writeStorage('users', [
    {
      id: 'new-seller',
      name: 'سارا کریمی',
      email: 'new-seller@example.com',
      password: 'demo',
      role: 'seller',
      is_active: true,
    },
  ])
  writeStorage('seller_applications', [
    {
      id: 'app-1',
      user_id: 'new-seller',
      shop_name: 'فروشگاه سارا',
      description: 'فروش لوازم دیجیتال',
      status: 'approved',
      reason: 'تأیید شد',
      created_at: '2026-12-28T09:00:00Z',
    },
  ])
  setCurrentUserId('new-seller')

  const created = await createSellerProduct({
    title: 'پایه نگهدارنده گوشی',
    description: 'مناسب میز کار و خودرو',
    category_id: 'mobile',
    colors: [{ name: 'مشکی', hex: '#111111' }],
    variants: [{ name: 'مشکی', price: 320000, original_price: 400000, stock: 8 }],
  })

  expect(created.seller_name).toBe('فروشگاه سارا')
  expect(created.images).toEqual(['/product-placeholder.svg'])
  expect(created.is_suggested).toBe(false)

  const shopProducts = await getProducts({ ordering: '-created_at', page_size: 20 })
  expect(shopProducts.results[0].id).toBe(created.id)
})

test('updates an owned product while preserving variant ids and metadata', async () => {
  setCurrentUserId('seller-digino')
  const original = await getSellerProduct('headphone')

  const updated = await updateSellerProduct('headphone', {
    title: 'هدفون بی‌سیم نسخه جدید',
    description: original.description,
    category_id: original.category_id,
    colors: original.colors,
    existing_images: original.images,
    variants: [
      { ...original.variants[0], price: 4500000, stock: 9 },
      { name: 'آبی', price: 4600000, original_price: null, stock: 3 },
    ],
  })

  expect(updated.title).toBe('هدفون بی‌سیم نسخه جدید')
  expect(updated.variants[0].id).toBe(original.variants[0].id)
  expect(updated.variants[0].price).toBe(4500000)
  expect(updated.is_suggested).toBe(original.is_suggested)
  expect(updated.rating).toBe(original.rating)
  expect(updated.created_at).toBe(original.created_at)
})

test('blocks reading, updating, or deleting another seller product', async () => {
  setCurrentUserId('seller-ava')

  await expect(getSellerProduct('headphone')).rejects.toThrow()
  await expect(
    updateSellerProduct('headphone', {
      title: 'تغییر غیرمجاز',
      description: 'توضیح',
      category_id: 'audio',
      colors: [],
      variants: [{ name: 'اصلی', price: 1000, original_price: null, stock: 1 }],
    }),
  ).rejects.toThrow()
  await expect(deleteSellerProduct('headphone')).rejects.toThrow()
})

test('deletes an owned product from storage', async () => {
  setCurrentUserId('seller-digino')

  await deleteSellerProduct('headphone')
  const page = await getSellerProducts({ page_size: 20 })

  expect(page.results.some((product) => product.id === 'headphone')).toBe(false)
})
