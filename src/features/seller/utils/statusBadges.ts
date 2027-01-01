import type { PackageStatus, PaymentStatus, ReturnStatus } from '@/shared/types/statuses'

export const packageBadgeVariant = {
  pending: 'warning',
  preparing: 'accent',
  shipped: 'accent',
  delivered: 'success',
  cancelled: 'danger',
} as const satisfies Record<PackageStatus, 'warning' | 'accent' | 'success' | 'danger'>

export const paymentBadgeVariant = {
  pending: 'warning',
  paid: 'success',
  failed: 'danger',
} as const satisfies Record<PaymentStatus, 'warning' | 'success' | 'danger'>

export const returnBadgeVariant = {
  requested: 'warning',
  approved: 'accent',
  rejected: 'danger',
  refunded: 'success',
} as const satisfies Record<ReturnStatus, 'warning' | 'accent' | 'danger' | 'success'>
