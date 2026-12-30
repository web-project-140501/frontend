import { mockCategories, mockProducts } from '@/shared/mock/products'
import { mockSellerApplications, mockUsers, type MockUser } from '@/shared/mock/users'
import type { Page } from '@/shared/types/api'
import type {
  Category,
  Product,
  ProductColor,
  ProductVariant,
  SellerApplication,
} from '@/shared/types/models'
import { ApiError } from '@/shared/utils/ApiError'
import { paginate } from '@/shared/utils/paginate'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorage } from '@/shared/utils/storage'

const productsStorageKey = 'products'
const fallbackProductImage = '/product-placeholder.svg'

export const maxProductImages = 3
export const maxProductImageBytes = 200 * 1024
export const acceptedProductImageTypes = ['image/jpeg', 'image/png', 'image/webp']

export type SellerProductFilters = {
  page?: number
  page_size?: number
}

export type SellerProductItem = Product & {
  category_name: string
}

export type SellerProductVariantInput = {
  id?: string
  name: string
  price: number
  original_price: number | null
  stock: number
}

export type SellerProductInput = {
  title: string
  description: string
  category_id: string
  colors: ProductColor[]
  variants: SellerProductVariantInput[]
  existing_images?: string[]
  image_files?: File[]
}

function readProducts() {
  return readStorage<Product[]>(productsStorageKey, mockProducts)
}

function readCategories() {
  return readStorage<Category[]>('categories', mockCategories)
}

function saveProducts(products: Product[]) {
  try {
    writeStorage(productsStorageKey, products)
  } catch {
    throw new ApiError('ذخیرهٔ کالا انجام نشد. حجم تصویرها را کمتر کنید و دوباره امتحان کنید.')
  }
}

function requireCurrentSeller(): MockUser {
  const userId = getCurrentUserId()
  const user = readStorage<MockUser[]>('users', mockUsers).find((item) => item.id === userId)
  if (!user || !user.is_active || user.role !== 'seller') {
    throw new ApiError('فقط فروشنده می‌تواند کالاهای خود را مدیریت کند.')
  }
  return user
}

function resolveSellerName(user: MockUser, products: Product[]): string {
  const existingProduct = products.find((product) => product.seller_id === user.id)
  if (existingProduct) return existingProduct.seller_name

  const approvedApplication = readStorage<SellerApplication[]>(
    'seller_applications',
    mockSellerApplications,
  ).find((application) => application.user_id === user.id && application.status === 'approved')
  if (approvedApplication) return approvedApplication.shop_name

  return user.name
}

function withCategoryName(product: Product, categories: Category[]): SellerProductItem {
  const category = categories.find((item) => item.id === product.category_id)
  return {
    ...product,
    category_name: category?.name ?? 'نامشخص',
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new ApiError('خواندن تصویر انتخاب‌شده ممکن نشد. دوباره امتحان کنید.'))
      }
    }
    reader.onerror = () => {
      reject(new ApiError('خواندن تصویر انتخاب‌شده ممکن نشد. دوباره امتحان کنید.'))
    }
    reader.readAsDataURL(file)
  })
}

async function resolveImages(existingImages: string[], imageFiles: File[]): Promise<string[]> {
  // A product may already have more pictures than the limit. It keeps them, but gets no new ones.
  if (imageFiles.length > 0 && existingImages.length + imageFiles.length > maxProductImages) {
    throw new ApiError('اطلاعات کالا کامل نیست.', {
      images: `حداکثر ${maxProductImages.toLocaleString('fa-IR')} تصویر می‌توانید برای هر کالا انتخاب کنید.`,
    })
  }

  for (const file of imageFiles) {
    if (!acceptedProductImageTypes.includes(file.type)) {
      throw new ApiError('اطلاعات کالا کامل نیست.', {
        images: 'فقط تصویرهای JPG، PNG و WebP مجاز هستند.',
      })
    }
    if (file.size > maxProductImageBytes) {
      throw new ApiError('اطلاعات کالا کامل نیست.', {
        images: 'حجم هر تصویر نباید بیشتر از ۲۰۰ کیلوبایت باشد.',
      })
    }
  }

  const uploadedUrls = await Promise.all(imageFiles.map(fileToDataUrl))
  const combined = [...existingImages, ...uploadedUrls].filter(Boolean)
  return combined.length > 0 ? combined : [fallbackProductImage]
}

function validateProductFields(input: SellerProductInput, categories: Category[]) {
  const fieldErrors: Record<string, string> = {}

  const title = input.title.trim()
  if (!title) {
    fieldErrors.title = 'عنوان کالا را وارد کنید.'
  }

  const description = input.description.trim()
  if (!description) {
    fieldErrors.description = 'توضیح کوتاهی دربارهٔ کالا بنویسید.'
  }

  if (!categories.some((category) => category.id === input.category_id)) {
    fieldErrors.category_id = 'یک دسته‌بندی معتبر انتخاب کنید.'
  }

  const colors: ProductColor[] = []
  input.colors.forEach((color, index) => {
    const name = color.name.trim()
    const hex = color.hex.trim()
    if (!name && !hex) return
    if (!name) {
      fieldErrors[`colors.${index}.name`] = 'نام رنگ را وارد کنید یا ردیف را حذف کنید.'
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
      fieldErrors[`colors.${index}.hex`] = 'کد رنگ باید به شکل ‎#RRGGBB باشد.'
    }
    if (name && /^#[0-9a-fA-F]{6}$/.test(hex)) {
      colors.push({ name, hex })
    }
  })

  if (input.variants.length === 0) {
    fieldErrors.variants = 'دست‌کم یک گونه برای کالا ثبت کنید.'
  }

  const variants: ProductVariant[] = input.variants.map((variant, index) => {
    const name = variant.name.trim()
    if (!name) {
      fieldErrors[`variants.${index}.name`] = 'نام گونه را وارد کنید.'
    }
    if (!Number.isInteger(variant.price) || variant.price < 0) {
      fieldErrors[`variants.${index}.price`] = 'قیمت باید عدد صحیح نامنفی باشد.'
    }
    if (variant.original_price !== null) {
      if (!Number.isInteger(variant.original_price) || variant.original_price <= variant.price) {
        fieldErrors[`variants.${index}.original_price`] =
          'قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد.'
      }
    }
    if (!Number.isInteger(variant.stock) || variant.stock < 0) {
      fieldErrors[`variants.${index}.stock`] = 'موجودی باید عدد صحیح نامنفی باشد.'
    }

    return {
      id: variant.id?.trim() || `variant-${crypto.randomUUID()}`,
      name,
      price: variant.price,
      original_price: variant.original_price,
      stock: variant.stock,
    }
  })

  if (Object.keys(fieldErrors).length > 0) {
    throw new ApiError('لطفاً خطاهای فرم را برطرف کنید.', fieldErrors)
  }

  return { title, description, category_id: input.category_id, colors, variants }
}

// Phase 2: GET /api/seller/products/
export async function getSellerProducts(
  filters: SellerProductFilters = {},
): Promise<Page<SellerProductItem>> {
  const seller = requireCurrentSeller()
  const categories = readCategories()
  const products = readProducts()
    .filter((product) => product.seller_id === seller.id)
    .toSorted((a, b) => b.created_at.localeCompare(a.created_at))
    .map((product) => withCategoryName(product, categories))

  return paginate(products, filters.page, filters.page_size)
}

// Phase 2: POST /api/seller/products/
export async function createSellerProduct(input: SellerProductInput): Promise<SellerProductItem> {
  const seller = requireCurrentSeller()
  const categories = readCategories()
  const products = readProducts()
  const validated = validateProductFields(input, categories)
  const images = await resolveImages(input.existing_images ?? [], input.image_files ?? [])

  const newProduct: Product = {
    id: `product-${crypto.randomUUID()}`,
    ...validated,
    seller_id: seller.id,
    seller_name: resolveSellerName(seller, products),
    images,
    rating: null,
    review_count: 0,
    is_suggested: false,
    created_at: new Date().toISOString(),
  }

  saveProducts([newProduct, ...products])
  return withCategoryName(newProduct, categories)
}

function findOwnedProductIndex(products: Product[], productId: string, sellerId: string): number {
  const index = products.findIndex((product) => product.id === productId)
  if (index === -1) {
    throw new ApiError('این کالا پیدا نشد.')
  }
  if (products[index].seller_id !== sellerId) {
    throw new ApiError('شما فقط مجاز به مدیریت کالاهای فروشگاه خود هستید.')
  }
  return index
}

// Phase 2: GET /api/seller/products/:id/
export async function getSellerProduct(productId: string): Promise<SellerProductItem> {
  const seller = requireCurrentSeller()
  const products = readProducts()
  const index = findOwnedProductIndex(products, productId, seller.id)
  return withCategoryName(products[index], readCategories())
}

// The form does not edit the options, so they come from the saved variants. They stay only while
// every variant still matches its own. Otherwise the product page lists the full names.
function keepOptions(
  variants: ProductVariant[],
  colors: ProductColor[],
  saved: ProductVariant[],
): ProductVariant[] {
  const withOptions = variants.map((variant) => {
    const match = saved.find(({ id, name }) => id === variant.id && name === variant.name)
    return { ...variant, options: match?.options }
  })
  const allMatch = withOptions.every(
    ({ options }) =>
      options && (!options.color || colors.some(({ name }) => name === options.color)),
  )
  return allMatch ? withOptions : variants
}

// Phase 2: PATCH /api/seller/products/:id/
export async function updateSellerProduct(
  productId: string,
  input: SellerProductInput,
): Promise<SellerProductItem> {
  const seller = requireCurrentSeller()
  const categories = readCategories()
  const products = readProducts()
  const index = findOwnedProductIndex(products, productId, seller.id)
  const existing = products[index]
  const existingVariantIds = new Set(existing.variants.map((variant) => variant.id))

  const validated = validateProductFields(input, categories)
  const images = await resolveImages(input.existing_images ?? [], input.image_files ?? [])

  const variants = validated.variants.map((variant) => ({
    ...variant,
    id: existingVariantIds.has(variant.id) ? variant.id : `variant-${crypto.randomUUID()}`,
  }))

  const updated: Product = {
    ...existing,
    ...validated,
    variants: keepOptions(variants, validated.colors, existing.variants),
    images,
  }

  const nextProducts = [...products]
  nextProducts[index] = updated
  saveProducts(nextProducts)
  return withCategoryName(updated, categories)
}

// Phase 2: DELETE /api/seller/products/:id/
export async function deleteSellerProduct(productId: string): Promise<void> {
  const seller = requireCurrentSeller()
  const products = readProducts()
  findOwnedProductIndex(products, productId, seller.id)
  saveProducts(products.filter((product) => product.id !== productId))
}
