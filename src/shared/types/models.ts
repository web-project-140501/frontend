import type { OptionType } from './options'
import type {
  ApplicationStatus,
  PackageStatus,
  PaymentStatus,
  ReturnStatus,
  TicketStatus,
} from './statuses'

// Money is an integer in toman. Dates are ISO strings.

// Users

export type Role = 'customer' | 'seller' | 'admin'

export type User = {
  id: string
  name: string
  email: string
  role: Role
  is_active: boolean
}

export type Address = {
  id: string
  user_id: string
  title: string
  receiver_name: string
  phone: string
  province: string
  city: string
  street: string
  postal_code: string
}

export type SellerApplication = {
  id: string
  user_id: string
  shop_name: string
  description: string
  status: ApplicationStatus
  reason: string
  created_at: string
}

// Products

export type Category = {
  id: string
  name: string
}

export type ProductColor = {
  name: string
  // A CSS color such as #1f2f4d.
  hex: string
}

export type ProductVariant = {
  id: string
  // The full name for the cart and orders, such as «مشکی، سایز ۴۱».
  name: string
  // The same choices as separate values. A color is the name of one of the product's colors.
  // Without them the product page shows a list of the full names.
  options?: Partial<Record<OptionType, string>>
  price: number
  original_price: number | null
  stock: number
}

export type Product = {
  id: string
  title: string
  description: string
  category_id: string
  seller_id: string
  seller_name: string
  images: string[]
  colors: ProductColor[]
  variants: ProductVariant[]
  // The average of the reviews, or null when there are none.
  rating: number | null
  review_count: number
  is_suggested: boolean
  created_at: string
}

export type WishlistItem = {
  user_id: string
  product_id: string
}

export type Review = {
  id: string
  product_id: string
  user_id: string
  user_name: string
  rating: number
  text: string
  created_at: string
}

export type Question = {
  id: string
  product_id: string
  user_id: string
  user_name: string
  text: string
  answer: string | null
  created_at: string
}

export type ProductReport = {
  id: string
  product_id: string
  user_id: string
  reason: string
  is_resolved: boolean
  created_at: string
}

// Cart and orders

// What the browser stores.
export type CartItem = {
  variant_id: string
  quantity: number
}

// What the pages get: the item with all the details they show.
export type CartLine = CartItem & {
  product_id: string
  title: string
  variant_name: string
  image: string
  seller_id: string
  seller_name: string
  price: number
  original_price: number | null
  stock: number
}

export type DiscountCode = {
  id: string
  code: string
  percent: number
  min_order_total: number
  usage_limit: number
  used_count: number
  expires_at: string
  is_active: boolean
}

// A campaign applies to one category or one seller. The other field is null.
export type Campaign = {
  id: string
  title: string
  percent: number
  category_id: string | null
  seller_id: string | null
  starts_at: string
  ends_at: string
}

// Title and price are copied here, so later product changes do not affect old orders.
export type OrderItem = {
  id: string
  product_id: string
  variant_id: string
  title: string
  variant_name: string
  price: number
  quantity: number
}

export type StatusChange<Status> = {
  status: Status
  changed_at: string
  changed_by: string
  note: string
}

// The part of an order that one seller sends.
export type OrderPackage = {
  id: string
  seller_id: string
  seller_name: string
  status: PackageStatus
  shipping_method: string
  shipping_cost: number
  tracking_code: string | null
  items: OrderItem[]
  history: StatusChange<PackageStatus>[]
}

export type Order = {
  id: string
  number: string
  user_id: string
  created_at: string
  payment_status: PaymentStatus
  address: Address
  discount_code: string | null
  items_total: number
  discount_total: number
  shipping_total: number
  total: number
  packages: OrderPackage[]
}

// Returns, tickets and notifications

export type ReturnRequest = {
  id: string
  user_id: string
  order_id: string
  order_item_id: string
  reason: string
  description: string
  images: string[]
  status: ReturnStatus
  history: StatusChange<ReturnStatus>[]
  created_at: string
}

export type TicketMessage = {
  id: string
  user_id: string
  user_name: string
  text: string
  created_at: string
}

export type Ticket = {
  id: string
  user_id: string
  order_id: string | null
  subject: string
  status: TicketStatus
  messages: TicketMessage[]
  created_at: string
}

export type Notification = {
  id: string
  user_id: string
  kind: 'stock' | 'order' | 'ticket'
  text: string
  is_read: boolean
  created_at: string
}

// One line in the history of admin changes.
export type AdminEvent = {
  id: string
  admin_id: string
  action: string
  reason: string
  created_at: string
}
