import { useState, type FormEvent } from 'react'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { DatePicker } from '@/shared/ui/DatePicker'
import { Dialog } from '@/shared/ui/Dialog'
import { Input } from '@/shared/ui/Input'
import { RadioGroup } from '@/shared/ui/RadioGroup'
import { Select } from '@/shared/ui/Select'
import { Textarea } from '@/shared/ui/Textarea'
import { ApiError } from '@/shared/utils/ApiError'
import {
  campaignTargetTypeLabels,
  type CampaignInput,
  type CampaignItem,
  type CampaignTargetType,
  type CampaignTargets,
} from '../api/adminCampaignsApi'
import { isoToLocalDateInput } from '../utils/dates'
import styles from './CampaignFormDialog.module.css'

type CampaignFormDialogProps = {
  campaign?: CampaignItem | null
  targets: CampaignTargets
  isPending: boolean
  error: Error | null
  onSubmit: (input: CampaignInput) => void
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

export function CampaignFormDialog({
  campaign = null,
  targets,
  isPending,
  error,
  onSubmit,
  onClose,
}: CampaignFormDialogProps) {
  const isEditing = campaign !== null
  const initialTargetType: CampaignTargetType = campaign?.target_type ?? 'category'
  const initialTargetId =
    campaign !== null
      ? (campaign.category_id ?? campaign.seller_id ?? '')
      : (targets.categories[0]?.id ?? '')

  const [title, setTitle] = useState(campaign?.title ?? '')
  const [percent, setPercent] = useState(campaign ? String(campaign.percent) : '')
  const [targetType, setTargetType] = useState<CampaignTargetType>(initialTargetType)
  const [targetId, setTargetId] = useState(initialTargetId)
  const [startsDate, setStartsDate] = useState(
    campaign ? isoToLocalDateInput(campaign.starts_at) : '',
  )
  const [endsDate, setEndsDate] = useState(campaign ? isoToLocalDateInput(campaign.ends_at) : '')
  const [reason, setReason] = useState('')
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({})

  const serverFieldErrors = error instanceof ApiError ? error.fieldErrors : {}
  const fieldErrors = { ...serverFieldErrors, ...localErrors }
  const generalError =
    error && Object.keys(serverFieldErrors).length === 0 ? error.message : undefined

  const targetOptions = targetType === 'category' ? targets.categories : targets.sellers

  function clearFieldError(field: string) {
    if (!localErrors[field]) return
    setLocalErrors((current) => {
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  function handleTargetTypeChange(nextType: string) {
    const typed = nextType as CampaignTargetType
    const nextOptions = typed === 'category' ? targets.categories : targets.sellers
    setTargetType(typed)
    setTargetId(nextOptions[0]?.id ?? '')
    clearFieldError('target_id')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedPercent = parseWholeNumber(percent)
    const errors: Record<string, string> = {}

    if (!title.trim()) {
      errors.title = 'عنوان کمپین را وارد کنید.'
    }

    if (!Number.isSafeInteger(parsedPercent) || parsedPercent < 1 || parsedPercent > 99) {
      errors.percent = 'درصد تخفیف باید عدد صحیح بین ۱ تا ۹۹ باشد.'
    }

    if (!targetId || !targetOptions.some((option) => option.id === targetId)) {
      errors.target_id =
        targetType === 'category'
          ? 'یک دسته‌بندی معتبر انتخاب کنید.'
          : 'یک فروشندهٔ معتبر انتخاب کنید.'
    }

    if (!startsDate) {
      errors.starts_date = 'تاریخ شروع را انتخاب کنید.'
    }

    if (!endsDate) {
      errors.ends_date = 'تاریخ پایان را انتخاب کنید.'
    } else if (startsDate && endsDate < startsDate) {
      errors.ends_date = 'تاریخ پایان نمی‌تواند قبل از تاریخ شروع باشد.'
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
      title,
      percent: parsedPercent,
      target_type: targetType,
      target_id: targetId,
      starts_date: startsDate,
      ends_date: endsDate,
      reason,
    })
  }

  return (
    <Dialog
      title={isEditing ? `ویرایش کمپین «${campaign.title}»` : 'ساخت کمپین جدید'}
      description="در فاز اول، کمپین‌ها فقط در پنل مدیر مدیریت می‌شوند و قیمت کالاها در فروشگاه را تغییر نمی‌دهند."
      onClose={onClose}
      size="md"
    >
      <form onSubmit={handleSubmit} noValidate className={styles.form}>
        {generalError && <Alert variant="danger">{generalError}</Alert>}

        <div className={styles.grid}>
          <Input
            label="عنوان کمپین"
            name="title"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              clearFieldError('title')
            }}
            error={fieldErrors.title}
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
        </div>

        <RadioGroup
          label="هدف کمپین"
          name="target_type"
          value={targetType}
          onChange={handleTargetTypeChange}
          disabled={isPending}
          options={[
            { value: 'category', label: campaignTargetTypeLabels.category },
            { value: 'seller', label: campaignTargetTypeLabels.seller },
          ]}
        />

        <Select
          label={targetType === 'category' ? 'دسته‌بندی' : 'فروشنده'}
          name="target_id"
          value={targetId}
          onChange={(event) => {
            setTargetId(event.target.value)
            clearFieldError('target_id')
          }}
          error={fieldErrors.target_id}
          disabled={isPending || targetOptions.length === 0}
        >
          {targetOptions.length === 0 && <option value="">موردی یافت نشد</option>}
          {targetOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </Select>

        <div className={styles.grid}>
          <DatePicker
            label="تاریخ شروع"
            name="starts_date"
            value={startsDate}
            max={endsDate || undefined}
            onChange={(nextDate) => {
              setStartsDate(nextDate)
              clearFieldError('starts_date')
              if (endsDate && nextDate && nextDate <= endsDate) {
                clearFieldError('ends_date')
              }
            }}
            error={fieldErrors.starts_date}
            disabled={isPending}
          />

          <DatePicker
            label="تاریخ پایان"
            name="ends_date"
            value={endsDate}
            min={startsDate || undefined}
            onChange={(nextDate) => {
              setEndsDate(nextDate)
              clearFieldError('ends_date')
            }}
            error={fieldErrors.ends_date}
            disabled={isPending}
          />
        </div>

        <Textarea
          label="دلیل تغییر"
          name="reason"
          placeholder="دلیل کوتاه ساخت یا ویرایش این کمپین را بنویسید..."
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
            {isPending ? 'در حال ذخیره...' : isEditing ? 'ذخیرهٔ تغییرات' : 'ساخت کمپین'}
          </Button>
          <Button variant="secondary" onClick={onClose} disabled={isPending}>
            انصراف
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
