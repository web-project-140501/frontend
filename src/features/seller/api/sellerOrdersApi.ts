import { prepareNotifications } from '@/features/account/api/notificationsApi'
import { mockOrders, mockReturnRequests } from '@/shared/mock/orders'
import { mockProducts } from '@/shared/mock/products'
import { mockSellerApplications, mockUsers, type MockUser } from '@/shared/mock/users'
import type { Page } from '@/shared/types/api'
import type {
  Order,
  OrderItem,
  OrderPackage,
  Product,
  ReturnRequest,
  SellerApplication,
} from '@/shared/types/models'
import {
  packageStatusLabels,
  type PackageStatus,
  type PaymentStatus,
  type ReturnStatus,
} from '@/shared/types/statuses'
import { ApiError } from '@/shared/utils/ApiError'
import { toPersianDigits } from '@/shared/utils/digits'
import { paginate } from '@/shared/utils/paginate'
import { getCurrentUserId } from '@/shared/utils/session'
import { readStorage, writeStorageBatch } from '@/shared/utils/storage'
import { formatJalaliDate } from '../utils/formatDate'

const ordersStorageKey = 'orders'
const productsStorageKey = 'products'
const returnsStorageKey = 'return_requests'
const fallbackProductImage = '/product-placeholder.svg'

export const lowStockThreshold = 3

// Forward-only transitions matching the existing sample order history.
export const allowedPackageTransitions: Record<PackageStatus, PackageStatus[]> = {
  pending: ['preparing', 'shipped', 'delivered', 'cancelled'],
  preparing: ['shipped', 'delivered', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

const defaultStatusNotes: Record<PackageStatus, string> = {
  pending: 'سفارش ثبت شد.',
  preparing: 'سفارش در حال آماده‌سازی است.',
  shipped: 'بسته ارسال شد.',
  delivered: 'بسته تحویل داده شد.',
  cancelled: 'بسته لغو شد.',
}

export type SellerOrderFilters = {
  status?: PackageStatus | 'all'
  page?: number
  page_size?: number
}

export type SellerPackageItem = {
  order_id: string
  order_number: string
  order_created_at: string
  payment_status: PaymentStatus
  customer_name: string
  shipping_city: string
  shipping_province: string
  shipping_address: {
    receiver_name: string
    phone: string
    province: string
    city: string
    street: string
    postal_code: string
  }
  package: OrderPackage
  items_total: number
  units_count: number
  allowed_next_statuses: PackageStatus[]
}

export type UpdateSellerPackageStatusInput = {
  order_id: string
  package_id: string
  status: PackageStatus
  note?: string
  tracking_code?: string
}

export type SellerSalesDay = {
  date_key: string
  label: string
  total: number
  package_count: number
}

export type LowStockVariantItem = {
  product_id: string
  product_title: string
  product_image: string
  variant_id: string
  variant_name: string
  stock: number
  price: number
}

export type SellerSalesReport = {
  sales_total: number
  shipping_total: number
  package_count: number
  units_sold: number
  pending_count: number
  low_stock_count: number
  daily_sales: SellerSalesDay[]
  low_stock_variants: LowStockVariantItem[]
}

export type SellerReturnFilters = {
  status?: ReturnStatus | 'all'
  page?: number
  page_size?: number
}

export type SellerReturnItem = {
  id: string
  order_id: string
  order_number: string
  package_id: string
  order_item_id: string
  product_title: string
  variant_name: string
  item_price: number
  item_quantity: number
  customer_name: string
  reason: string
  description: string
  images: string[]
  status: ReturnStatus
  history: ReturnRequest['history']
  created_at: string
}

function readOrders() {
  return readStorage<Order[]>(ordersStorageKey, mockOrders)
}

function readProducts() {
  return readStorage<Product[]>(productsStorageKey, mockProducts)
}

function readReturns() {
  return readStorage<ReturnRequest[]>(returnsStorageKey, mockReturnRequests)
}

function requireCurrentSeller(): MockUser {
  const userId = getCurrentUserId()
  const user = readStorage<MockUser[]>('users', mockUsers).find((item) => item.id === userId)
  if (!user || !user.is_active || user.role !== 'seller') {
    throw new ApiError('فقط فروشنده می‌تواند سفارش‌های فروشگاه خود را مدیریت کند.')
  }
  return user
}

function resolveSellerName(user: MockUser, pkgSellerName: string): string {
  if (pkgSellerName.trim()) return pkgSellerName

  const approvedApplication = readStorage<SellerApplication[]>(
    'seller_applications',
    mockSellerApplications,
  ).find((application) => application.user_id === user.id && application.status === 'approved')
  if (approvedApplication) return approvedApplication.shop_name

  return user.name
}

function getPackageTotals(pkg: OrderPackage) {
  return pkg.items.reduce(
    (acc, item) => ({
      items_total: acc.items_total + item.price * item.quantity,
      units_count: acc.units_count + item.quantity,
    }),
    { items_total: 0, units_count: 0 },
  )
}

function toSellerPackageItem(order: Order, pkg: OrderPackage): SellerPackageItem {
  const { items_total, units_count } = getPackageTotals(pkg)
  return {
    order_id: order.id,
    order_number: order.number,
    order_created_at: order.created_at,
    payment_status: order.payment_status,
    customer_name: order.address.receiver_name,
    shipping_city: order.address.city,
    shipping_province: order.address.province,
    shipping_address: {
      receiver_name: order.address.receiver_name,
      phone: order.address.phone,
      province: order.address.province,
      city: order.address.city,
      street: order.address.street,
      postal_code: order.address.postal_code,
    },
    package: pkg,
    items_total,
    units_count,
    allowed_next_statuses:
      order.payment_status === 'paid' ? allowedPackageTransitions[pkg.status] : [],
  }
}

function toLocalDateKey(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// Phase 2: GET /api/seller/orders/
export async function getSellerOrders(
  filters: SellerOrderFilters = {},
): Promise<Page<SellerPackageItem>> {
  const seller = requireCurrentSeller()
  const statusFilter = filters.status ?? 'all'

  const packages = readOrders()
    .flatMap((order) =>
      order.packages
        .filter((pkg) => pkg.seller_id === seller.id)
        .filter((pkg) => statusFilter === 'all' || pkg.status === statusFilter)
        .map((pkg) => toSellerPackageItem(order, pkg)),
    )
    .toSorted((a, b) => b.order_created_at.localeCompare(a.order_created_at))

  return paginate(packages, filters.page, filters.page_size)
}

function restorePackageStock(pkg: OrderPackage) {
  // A seller may have edited or removed a variant since the payment.
  return readProducts().map((product) => {
    if (product.seller_id !== pkg.seller_id) return product
    const items = pkg.items.filter((item) => item.product_id === product.id)
    if (!items.length) return product
    const variants = product.variants.map((variant) => {
      const item = items.find((item) => item.variant_id === variant.id)
      return item ? { ...variant, stock: variant.stock + item.quantity } : variant
    })
    return { ...product, variants }
  })
}

// Phase 2: PATCH /api/seller/orders/:order_id/packages/:package_id/
export async function updateSellerPackageStatus(
  input: UpdateSellerPackageStatusInput,
): Promise<SellerPackageItem> {
  const seller = requireCurrentSeller()
  const orders = readOrders()
  const order = orders.find((item) => item.id === input.order_id)
  if (!order) {
    throw new ApiError('این سفارش پیدا نشد.')
  }

  const pkg = order.packages.find((item) => item.id === input.package_id)
  if (!pkg) {
    throw new ApiError('این بسته در سفارش پیدا نشد.')
  }
  if (pkg.seller_id !== seller.id) {
    throw new ApiError('شما فقط مجاز به تغییر وضعیت بسته‌های فروشگاه خود هستید.')
  }
  if (order.payment_status !== 'paid') {
    throw new ApiError('تا پیش از پرداخت سفارش، امکان تغییر وضعیت بسته وجود ندارد.')
  }

  const allowed = allowedPackageTransitions[pkg.status]
  if (!allowed.includes(input.status)) {
    throw new ApiError('تغییر وضعیت انتخاب‌شده برای این بسته مجاز نیست.')
  }

  const trimmedNote = input.note?.trim() ?? ''
  const trimmedTracking = input.tracking_code?.trim() ?? ''
  const nextTrackingCode =
    input.status === 'shipped' ? trimmedTracking || pkg.tracking_code : pkg.tracking_code

  const changedBy = resolveSellerName(seller, pkg.seller_name)
  const updatedPackage: OrderPackage = {
    ...pkg,
    status: input.status,
    tracking_code: nextTrackingCode,
    history: [
      ...pkg.history,
      {
        status: input.status,
        changed_at: new Date().toISOString(),
        changed_by: changedBy,
        note: trimmedNote || defaultStatusNotes[input.status],
      },
    ],
  }

  // Keep every other seller's package in the same order untouched.
  const updatedOrder: Order = {
    ...order,
    packages: order.packages.map((item) => (item.id === pkg.id ? updatedPackage : item)),
  }
  const nextOrders = orders.map((item) => (item.id === order.id ? updatedOrder : item))

  const orderNumber = toPersianDigits(order.number)
  const statusLabel = packageStatusLabels[input.status]

  writeStorageBatch({
    [ordersStorageKey]: nextOrders,
    ...(input.status === 'cancelled' ? { [productsStorageKey]: restorePackageStock(pkg) } : {}),
    ...prepareNotifications([
      {
        user_id: order.user_id,
        kind: 'order',
        text: `وضعیت بستهٔ ${changedBy} در سفارش ${orderNumber} به «${statusLabel}» تغییر کرد.`,
      },
    ]),
  })

  return toSellerPackageItem(updatedOrder, updatedPackage)
}

// Phase 2: GET /api/seller/report/
export async function getSellerSalesReport(): Promise<SellerSalesReport> {
  const seller = requireCurrentSeller()
  const orders = readOrders()
  const products = readProducts().filter((product) => product.seller_id === seller.id)

  let sales_total = 0
  let shipping_total = 0
  let package_count = 0
  let units_sold = 0
  let pending_count = 0
  const dayBuckets = new Map<string, SellerSalesDay>()

  for (const order of orders) {
    if (order.payment_status !== 'paid') continue

    for (const pkg of order.packages) {
      if (pkg.seller_id !== seller.id) continue
      if (pkg.status === 'cancelled') continue

      const { items_total, units_count } = getPackageTotals(pkg)
      sales_total += items_total
      shipping_total += pkg.shipping_cost
      package_count += 1
      units_sold += units_count
      if (pkg.status === 'pending' || pkg.status === 'preparing') {
        pending_count += 1
      }

      const dateKey = toLocalDateKey(order.created_at)
      const existing = dayBuckets.get(dateKey)
      if (existing) {
        existing.total += items_total
        existing.package_count += 1
      } else {
        dayBuckets.set(dateKey, {
          date_key: dateKey,
          label: formatJalaliDate(order.created_at),
          total: items_total,
          package_count: 1,
        })
      }
    }
  }

  const daily_sales = Array.from(dayBuckets.values()).toSorted((a, b) =>
    a.date_key.localeCompare(b.date_key),
  )

  const low_stock_variants: LowStockVariantItem[] = products
    .flatMap((product) =>
      product.variants
        .filter((variant) => variant.stock <= lowStockThreshold)
        .map((variant) => ({
          product_id: product.id,
          product_title: product.title,
          product_image: product.images[0] ?? fallbackProductImage,
          variant_id: variant.id,
          variant_name: variant.name,
          stock: variant.stock,
          price: variant.price,
        })),
    )
    .toSorted(
      (a, b) => a.stock - b.stock || a.product_title.localeCompare(b.product_title, 'fa-IR'),
    )

  return {
    sales_total,
    shipping_total,
    package_count,
    units_sold,
    pending_count,
    low_stock_count: low_stock_variants.length,
    daily_sales,
    low_stock_variants,
  }
}

// Phase 2: GET /api/seller/returns/
export async function getSellerReturns(
  filters: SellerReturnFilters = {},
): Promise<Page<SellerReturnItem>> {
  const seller = requireCurrentSeller()
  const statusFilter = filters.status ?? 'all'
  const orders = readOrders()

  const ownedItems = new Map<string, { order: Order; pkg: OrderPackage; item: OrderItem }>()
  for (const order of orders) {
    for (const pkg of order.packages) {
      if (pkg.seller_id !== seller.id) continue
      for (const item of pkg.items) {
        ownedItems.set(`${order.id}:${item.id}`, { order, pkg, item })
      }
    }
  }

  const results = readReturns()
    .flatMap((request) => {
      const match = ownedItems.get(`${request.order_id}:${request.order_item_id}`)
      if (!match) return []
      if (statusFilter !== 'all' && request.status !== statusFilter) return []

      const { order, pkg, item } = match
      return [
        {
          id: request.id,
          order_id: order.id,
          order_number: order.number,
          package_id: pkg.id,
          order_item_id: item.id,
          product_title: item.title,
          variant_name: item.variant_name,
          item_price: item.price,
          item_quantity: item.quantity,
          customer_name: order.address.receiver_name,
          reason: request.reason,
          description: request.description,
          images: request.images,
          status: request.status,
          history: request.history,
          created_at: request.created_at,
        } satisfies SellerReturnItem,
      ]
    })
    .toSorted((a, b) => b.created_at.localeCompare(a.created_at))

  return paginate(results, filters.page, filters.page_size)
}
