import { expect, test } from 'vitest'
import { getProducts } from '@/features/products/api/productsApi'
import {
  createSellerProduct,
  deleteSellerProduct,
  getSellerProduct,
  getSellerProducts,
  updateSellerProduct,
} from '@/features/seller/api/sellerProductsApi'
import type { Product } from '@/shared/types/models'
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

// A sample product with more pictures than the limit and a color for each variant.
async function saveProductWithOptions() {
  setCurrentUserId('seller-digino')
  const { category_name: _, ...headphone } = await getSellerProduct('headphone')
  const product: Product = {
    ...headphone,
    images: ['/1.webp', '/2.webp', '/3.webp', '/4.webp'],
    colors: [
      { name: 'مشکی', hex: '#111111' },
      { name: 'آبی', hex: '#2244aa' },
    ],
    variants: ['مشکی', 'آبی'].map((color) => ({
      id: color,
      name: color,
      options: { color },
      price: 1000,
      original_price: null,
      stock: 2,
    })),
  }
  writeStorage('products', [product])
  return product
}

test('saves the color and size of new and edited variants', async () => {
  const product = await saveProductWithOptions()
  const [first] = product.variants

  const updated = await updateSellerProduct(product.id, {
    ...product,
    variants: [
      { ...first, options: { color: 'مشکی', size: ' M ' } },
      { ...first, id: undefined, options: { color: 'آبی', size: 'M' } },
    ],
  })

  expect(updated.variants.map(({ options }) => options)).toEqual([
    { color: 'مشکی', size: 'M' },
    { color: 'آبی', size: 'M' },
  ])
})

test('rejects options that are missing, repeated or not in the product colors', async () => {
  const product = await saveProductWithOptions()
  const [first, second] = product.variants
  const save = (options: Product['variants'][number]['options']) =>
    updateSellerProduct(product.id, { ...product, variants: [first, { ...second, options }] })
  const colorError = { fieldErrors: { 'variants.1.color': expect.any(String) } }

  await expect(save({})).rejects.toMatchObject(colorError)
  await expect(save({ color: 'مشکی' })).rejects.toMatchObject(colorError)
  await expect(save({ color: 'قرمز' })).rejects.toMatchObject(colorError)
})

test('keeps pictures over the limit but does not add more', async () => {
  const product = await saveProductWithOptions()

  const updated = await updateSellerProduct(product.id, {
    ...product,
    existing_images: product.images,
  })
  expect(updated.images).toEqual(product.images)

  await expect(
    updateSellerProduct(product.id, {
      ...product,
      existing_images: product.images,
      image_files: [new File(['x'], 'new.png', { type: 'image/png' })],
    }),
  ).rejects.toMatchObject({ fieldErrors: { images: expect.any(String) } })
})
