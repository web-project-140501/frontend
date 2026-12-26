// All statuses and their Persian labels. Use these lists instead of typing a status again.

export const packageStatusLabels = {
  pending: 'در انتظار تأیید',
  preparing: 'در حال آماده‌سازی',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده',
}
export type PackageStatus = keyof typeof packageStatusLabels

export const paymentStatusLabels = {
  pending: 'در انتظار پرداخت',
  paid: 'پرداخت شده',
  failed: 'ناموفق',
}
export type PaymentStatus = keyof typeof paymentStatusLabels

export const returnStatusLabels = {
  requested: 'ثبت شده',
  approved: 'تأیید شده',
  rejected: 'رد شده',
  refunded: 'بازپرداخت شده',
}
export type ReturnStatus = keyof typeof returnStatusLabels

export const applicationStatusLabels = {
  pending: 'در انتظار بررسی',
  approved: 'تأیید شده',
  rejected: 'رد شده',
}
export type ApplicationStatus = keyof typeof applicationStatusLabels

export const ticketStatusLabels = {
  open: 'باز',
  closed: 'بسته',
}
export type TicketStatus = keyof typeof ticketStatusLabels
