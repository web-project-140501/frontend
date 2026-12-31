import { useState, type FormEvent } from 'react'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { Checkbox } from '@/shared/ui/Checkbox'
import { DatePicker } from '@/shared/ui/DatePicker'
import { Dialog } from '@/shared/ui/Dialog'
import { Input } from '@/shared/ui/Input'
import { Textarea } from '@/shared/ui/Textarea'
import { ApiError } from '@/shared/utils/ApiError'
import type { DiscountCodeInput, DiscountCodeItem } from '../api/adminDiscountsApi'
import { isoToLocalDateInput } from '../utils/dates'
import styles from './DiscountCodeFormDialog.module.css'

type DiscountCodeFormDialogProps = {
  discount?: DiscountCodeItem | null
  isPending: boolean
  error: Error | null
  onSubmit: (input: DiscountCodeInput) => void
  onClose: () => void
}

function parseWholeNumber(raw: string): number {
  const normalized = raw
    .trim()
    .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replaceAll(',', '')
    .replaceAll('٬', '')
  if (!/^\d+$/.test(normalized)) return Number.NaN
  return Number(normalized)
}

export function DiscountCodeFormDialog({
  discount = null,
  isPending,
  error,
  onSubmit,
  onClose,
}: DiscountCodeFormDialogProps) {
  const isEditing = discount !== null

  const [code, setCode] = useState(discount?.code ?? '')
  const [percent, setPercent] = useState(discount ? String(discount.percent) : '')
  const [minOrderTotal, setMinOrderTotal] = useState(
    discount ? String(discount.min_order_total) : '0',
  )
  const [usageLimit, setUsageLimit] = useState(discount ? String(discount.usage_limit) : '')
  const [expiresDate, setExpiresDate] = useState(
    discount ? isoToLocalDateInput(discount.expires_at) : '',
  )
  const [isActive, setIsActive] = useState(discount?.is_active ?? true)
  const [reason, setReason] = useState('')
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})

  const serverFieldErrors = error instanceof ApiError ? error.fieldErrors : {}
  const fieldErrors = { ...serverFieldErrors, ...localErrors }
  const generalError =
    error && Object.keys(serverFieldErrors).length === 0 ? error.message : undefined

  function clearFieldError(field: string) {
    if (!localErrors[field]) return
    setLocalErrors((current) => {
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedPercent = parseWholeNumber(percent)
    const parsedMinOrderTotal = parseWholeNumber(minOrderTotal)
    const parsedUsageLimit = parseWholeNumber(usageLimit)
    const errors: Record<string, string> = {}

    if (!code.trim()) {
      errors.code = 'کد تخفیف را وارد کنید.'
    } else if (/\s/.test(code.trim())) {
      errors.code = 'کد تخفیف نباید فاصله داشته باشد.'
    }

    if (!Number.isSafeInteger(parsedPercent) || parsedPercent < 1 || parsedPercent > 99) {
      errors.percent = 'درصد تخفیف باید عدد صحیح بین ۱ تا ۹۹ باشد.'
    }

    if (!Number.isSafeInteger(parsedMinOrderTotal) || parsedMinOrderTotal < 0) {
      errors.min_order_total = 'حداقل مبلغ سفارش باید عدد صحیح نامنفی باشد.'
    }

    if (!Number.isSafeInteger(parsedUsageLimit) || parsedUsageLimit < 1) {
      errors.usage_limit = 'سقف استفاده باید حداقل ۱ باشد.'
    } else if (discount && parsedUsageLimit < discount.used_count) {
      const used = discount.used_count.toLocaleString('fa-IR')
      errors.usage_limit = `سقف استفاده نمی‌تواند کمتر از تعداد استفاده شده (${used}) باشد.`
    }

    if (!expiresDate) {
      errors.expires_date = 'تاریخ انقضا را انتخاب کنید.'
    }

    if (!reason.trim()) {
      errors.reason = 'برای ثبت این تغییر در تاریخچه، نوشتن یک دلیل کوتاه لازم است.'
    }

    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors)
      return
    }

    setLocalErrors({})
    onSubmit({
      code,
      percent: parsedPercent,
      min_order_total: parsedMinOrderTotal,
      usage_limit: parsedUsageLimit,
      expires_date: expiresDate,
      is_active: isActive,
      reason,
    })
  }

  return (
    <Dialog
      title={isEditing ? `ویرایش کد تخفیف ${discount.code}` : 'ساخت کد تخفیف جدید'}
      description={
        isEditing
          ? 'تغییرات روی بررسی‌های بعدی در سبد خرید و ثبت سفارش اعمال می‌شود.'
          : 'کد جدید بلافاصله برای مشتریان در سبد خرید و تسویه حساب در دسترس است.'
      }
      onClose={onClose}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        {generalError && <Alert variant="danger">{generalError}</Alert>}

        <div className={styles.grid}>
          <Input
            label="کد تخفیف"
            name="code"
            dir="ltr"
            value={code}
            onChange={(event) => {
              setCode(event.target.value)
              clearFieldError('code')
            }}
            error={fieldErrors.code}
            disabled={isPending}
          />

          <Input
            label="درصد تخفیف (۱ تا ۹۹)"
            name="percent"
            dir="ltr"
            inputMode="numeric"
            value={percent}
            onChange={(event) => {
              setPercent(event.target.value)
              clearFieldError('percent')
            }}
            error={fieldErrors.percent}
            disabled={isPending}
          />

          <Input
            label="حداقل مبلغ سفارش (تومان)"
            name="min_order_total"
            dir="ltr"
            inputMode="numeric"
            value={minOrderTotal}
            onChange={(event) => {
              setMinOrderTotal(event.target.value)
              clearFieldError('min_order_total')
            }}
            error={fieldErrors.min_order_total}
            disabled={isPending}
          />

          <Input
            label="سقف استفاده"
            name="usage_limit"
            dir="ltr"
            inputMode="numeric"
            value={usageLimit}
            onChange={(event) => {
              setUsageLimit(event.target.value)
              clearFieldError('usage_limit')
            }}
            error={fieldErrors.usage_limit}
            disabled={isPending}
          />
        </div>

        <DatePicker
          label="تاریخ انقضا"
          name="expires_date"
          value={expiresDate}
          onChange={(nextDate) => {
            setExpiresDate(nextDate)
            clearFieldError('expires_date')
          }}
          error={fieldErrors.expires_date}
          disabled={isPending}
        />

        {isEditing && (
          <p className={styles.meta}>
            تعداد استفادهٔ تاکنون: {discount.used_count.toLocaleString('fa-IR')} بار
          </p>
        )}

        <Checkbox
          label="کد تخفیف فعال باشد"
          name="is_active"
          checked={isActive}
          onChange={(event) => setIsActive(event.target.checked)}
          disabled={isPending}
        />

        <Textarea
          label="دلیل تغییر"
          name="reason"
          placeholder="دلیل کوتاه ساخت یا ویرایش این کد را بنویسید..."
          value={reason}
          onChange={(event) => {
            setReason(event.target.value)
            clearFieldError('reason')
          }}
          error={fieldErrors.reason}
          disabled={isPending}
        />

        <div className={styles.actions}>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'در حال ذخیره...' : isEditing ? 'ذخیرهٔ تغییرات' : 'ساخت کد تخفیف'}
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            انصراف
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
