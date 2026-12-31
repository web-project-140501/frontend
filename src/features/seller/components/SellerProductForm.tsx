import { Plus, Trash2, X } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import type { Category, Product, ProductColor } from '@/shared/types/models'
import { optionLabels } from '@/shared/types/options'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { ButtonLink } from '@/shared/ui/ButtonLink'
import { Card } from '@/shared/ui/Card'
import { FileInput } from '@/shared/ui/FileInput'
import { Input } from '@/shared/ui/Input'
import { Select } from '@/shared/ui/Select'
import { Textarea } from '@/shared/ui/Textarea'
import { ApiError } from '@/shared/utils/ApiError'
import { toEnglishDigits } from '@/shared/utils/digits'
import {
  acceptedProductImageTypes,
  maxProductImageBytes,
  maxProductImages,
  productPhotos,
  type SellerProductInput,
} from '@/features/seller/api/sellerProductsApi'
import { getOptionErrors } from '@/features/seller/utils/variantOptions'
import styles from './SellerProductForm.module.css'

type VariantDraft = {
  key: string
  id?: string
  name: string
  // The key of a row in the colors, so renaming that color keeps the choice.
  color: string
  size: string
  price: string
  originalPrice: string
  stock: string
}

type ColorDraft = {
  key: string
  name: string
  hex: string
}

type SellerProductFormProps = {
  categories: Category[]
  initialProduct?: Product
  submitLabel: string
  isPending: boolean
  submitError?: Error | null
  onSubmit: (input: SellerProductInput) => void
}

function PhotoPreview({ file }: { file: File }) {
  const [src, setSrc] = useState<string>()
  useEffect(() => {
    const reader = new FileReader()
    reader.onload = () => setSrc(String(reader.result))
    reader.onerror = () => setSrc(undefined)
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file])

  return src ? (
    <img src={src} alt={`پیش‌نمایش ${file.name}`} className={styles.imagePreview} />
  ) : null
}

function createVariantDraft(): VariantDraft {
  return {
    key: crypto.randomUUID(),
    name: '',
    color: '',
    size: '',
    price: '',
    originalPrice: '',
    stock: '1',
  }
}

function parseInteger(raw: string): number {
  const text = raw.trim()
  if (!/^[0-9۰-۹٠-٩]+$/.test(text)) return Number.NaN
  return Number(toEnglishDigits(text))
}

function parseOptionalInteger(raw: string): number | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  return parseInteger(trimmed)
}

function buildInitialVariants(colors: ColorDraft[], product?: Product): VariantDraft[] {
  if (!product || product.variants.length === 0) return [createVariantDraft()]
  return product.variants.map((variant) => ({
    key: variant.id,
    id: variant.id,
    name: variant.name,
    color: colors.find(({ name }) => name === variant.options?.color)?.key ?? '',
    size: variant.options?.size ?? '',
    price: String(variant.price),
    originalPrice: variant.original_price === null ? '' : String(variant.original_price),
    stock: String(variant.stock),
  }))
}

function buildInitialColors(product?: Product): ColorDraft[] {
  if (!product) return []
  return product.colors.map((color, index) => ({
    key: `${color.hex}-${index}`,
    name: color.name,
    hex: color.hex,
  }))
}

export function SellerProductForm({
  categories,
  initialProduct,
  submitLabel,
  isPending,
  submitError,
  onSubmit,
}: SellerProductFormProps) {
  const [title, setTitle] = useState(initialProduct?.title ?? '')
  const [description, setDescription] = useState(initialProduct?.description ?? '')
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? categories[0]?.id ?? '',
  )
  const [colors, setColors] = useState<ColorDraft[]>(() => buildInitialColors(initialProduct))
  const [variants, setVariants] = useState<VariantDraft[]>(() =>
    buildInitialVariants(colors, initialProduct),
  )
  const [existingImages, setExistingImages] = useState(() =>
    productPhotos(initialProduct?.images ?? []),
  )
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const apiErrors = submitError instanceof ApiError ? submitError.fieldErrors : {}
  const errors = { ...apiErrors, ...fieldErrors }
  const bannerError = formError ?? submitError?.message ?? null
  const namedColors = colors.filter(({ name }) => name.trim())
  const remainingSlots = Math.max(0, maxProductImages - existingImages.length)

  function clearError(key: string) {
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[key]
        return next
      })
    }
  }

  function updateVariant(
    key: string,
    field: keyof Omit<VariantDraft, 'key' | 'id'>,
    value: string,
  ) {
    const index = variants.findIndex((item) => item.key === key)
    if (index >= 0) {
      const errorKey =
        field === 'originalPrice'
          ? `variants.${index}.original_price`
          : `variants.${index}.${field}`
      clearError(errorKey)
    }
    setVariants((prev) =>
      prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    )
  }

  function updateColor(key: string, field: 'name' | 'hex', value: string) {
    const index = colors.findIndex((item) => item.key === key)
    if (index >= 0) clearError(`colors.${index}.${field}`)
    setColors((prev) => prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)))
  }

  // The errors are saved by row number, so they would move to another row.
  function removeVariant(key: string) {
    setVariants((prev) => prev.filter((item) => item.key !== key))
    setFieldErrors({})
  }

  function removeColor(key: string) {
    setColors((prev) => prev.filter((item) => item.key !== key))
    setVariants((prev) => prev.map((item) => (item.color === key ? { ...item, color: '' } : item)))
    setFieldErrors({})
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const nextErrors: Record<string, string> = {}
    if (!title.trim()) nextErrors.title = 'عنوان کالا را وارد کنید.'
    if (!description.trim()) nextErrors.description = 'توضیح کوتاهی دربارهٔ کالا بنویسید.'
    if (!categoryId) nextErrors.category_id = 'یک دسته‌بندی انتخاب کنید.'

    const parsedColors: ProductColor[] = []
    colors.forEach((color, index) => {
      const name = color.name.trim()
      const hex = color.hex.trim()
      if (!name) {
        nextErrors[`colors.${index}.name`] = 'نام رنگ را وارد کنید یا ردیف را حذف کنید.'
      }
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
        nextErrors[`colors.${index}.hex`] = 'کد رنگ باید به شکل ‎#RRGGBB باشد.'
      }
      parsedColors.push({ name, hex })
    })

    const parsedVariants = variants.map((variant, index) => {
      const name = variant.name.trim()
      const price = parseInteger(variant.price)
      const originalPrice = parseOptionalInteger(variant.originalPrice)
      const stock = parseInteger(variant.stock)

      if (!name) nextErrors[`variants.${index}.name`] = 'نام گونه را وارد کنید.'
      if (!Number.isSafeInteger(price) || price < 0) {
        nextErrors[`variants.${index}.price`] = 'قیمت فروش را به عدد صحیح نامنفی وارد کنید.'
      }
      if (originalPrice !== null) {
        if (
          !Number.isSafeInteger(originalPrice) ||
          (Number.isSafeInteger(price) && originalPrice <= price)
        ) {
          nextErrors[`variants.${index}.original_price`] =
            'قیمت قبل از تخفیف باید بیشتر از قیمت فروش باشد.'
        }
      }
      if (!Number.isSafeInteger(stock) || stock < 0) {
        nextErrors[`variants.${index}.stock`] = 'موجودی را به عدد صحیح نامنفی وارد کنید.'
      }

      return {
        id: variant.id,
        name,
        options: {
          color: colors.find(({ key }) => key === variant.color)?.name.trim(),
          size: variant.size.trim(),
        },
        price,
        original_price: originalPrice,
        stock,
      }
    })

    Object.assign(nextErrors, getOptionErrors(parsedVariants, parsedColors))

    if (imageFiles.length > remainingSlots) {
      nextErrors.images = `حداکثر ${maxProductImages.toLocaleString('fa-IR')} تصویر می‌توانید ثبت کنید.`
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      setFormError('لطفاً خطاهای مشخص‌شده در فرم را برطرف کنید.')
      return
    }

    setFieldErrors({})
    setFormError(null)
    onSubmit({
      title,
      description,
      category_id: categoryId,
      colors: parsedColors,
      variants: parsedVariants,
      existing_images: existingImages,
      image_files: imageFiles,
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={styles.form}>
      {bannerError && (
        <Alert variant="danger" title="ذخیرهٔ کالا انجام نشد">
          {bannerError}
        </Alert>
      )}

      <Card as="section" aria-labelledby="product-basic-title" className={styles.section}>
        <h2 id="product-basic-title" className={styles.sectionTitle}>
          اطلاعات پایه
        </h2>
        <div className={styles.grid}>
          <Input
            label="عنوان کالا"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value)
              clearError('title')
            }}
            error={errors.title}
            disabled={isPending}
          />
          <Select
            label="دسته‌بندی"
            value={categoryId}
            onChange={(event) => {
              setCategoryId(event.target.value)
              clearError('category_id')
            }}
            error={errors.category_id}
            disabled={isPending}
          >
            <option value="" disabled>
              انتخاب دسته‌بندی
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>
        <Textarea
          label="توضیحات کالا"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value)
            clearError('description')
          }}
          error={errors.description}
          disabled={isPending}
        />
      </Card>

      <Card as="section" aria-labelledby="product-colors-title" className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 id="product-colors-title" className={styles.sectionTitle}>
            رنگ‌ها (اختیاری)
          </h2>
          <Button
            variant="secondary"
            onClick={() =>
              setColors((prev) => [...prev, { key: crypto.randomUUID(), name: '', hex: '#1f2f4d' }])
            }
            disabled={isPending}
            className={styles.iconButton}
          >
            <Plus size={16} aria-hidden="true" />
            افزودن رنگ
          </Button>
        </div>

        {colors.length === 0 ? (
          <p className={styles.hint}>
            رنگ‌های کالا را اضافه کنید تا بتوانید برای هر گونه یک رنگ انتخاب کنید.
          </p>
        ) : (
          <div className={styles.rows}>
            {colors.map((color, index) => (
              <div key={color.key} className={styles.colorRow}>
                <Input
                  label={`نام رنگ ${(index + 1).toLocaleString('fa-IR')}`}
                  placeholder="مثلاً سرمه‌ای"
                  value={color.name}
                  onChange={(event) => updateColor(color.key, 'name', event.target.value)}
                  error={errors[`colors.${index}.name`]}
                  disabled={isPending}
                />
                <div className={styles.colorPickerGroup}>
                  <label htmlFor={`color-picker-${color.key}`} className={styles.colorLabel}>
                    نمونه
                  </label>
                  <input
                    id={`color-picker-${color.key}`}
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(color.hex) ? color.hex : '#1f2f4d'}
                    onChange={(event) => updateColor(color.key, 'hex', event.target.value)}
                    disabled={isPending}
                    className={styles.colorSwatch}
                  />
                </div>
                <Input
                  label="کد رنگ"
                  dir="ltr"
                  value={color.hex}
                  onChange={(event) => updateColor(color.key, 'hex', event.target.value)}
                  error={errors[`colors.${index}.hex`]}
                  disabled={isPending}
                />
                <Button
                  variant="danger"
                  aria-label={`حذف رنگ ${(index + 1).toLocaleString('fa-IR')}`}
                  onClick={() => removeColor(color.key)}
                  disabled={isPending}
                  className={styles.removeColorButton}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card as="section" aria-labelledby="product-variants-title" className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 id="product-variants-title" className={styles.sectionTitle}>
            گونه‌ها و موجودی
          </h2>
          <Button
            variant="secondary"
            onClick={() => setVariants((prev) => [...prev, createVariantDraft()])}
            disabled={isPending}
            className={styles.iconButton}
          >
            <Plus size={16} aria-hidden="true" />
            افزودن گونه
          </Button>
        </div>

        {errors.variants && <p className={styles.sectionError}>{errors.variants}</p>}

        <div className={styles.rows}>
          {variants.map((variant, index) => (
            <fieldset key={variant.key} className={styles.variantRow}>
              <legend className={styles.rowLegend}>
                گونهٔ {(index + 1).toLocaleString('fa-IR')}
              </legend>
              <div className={styles.variantFields}>
                <Input
                  label="نام گونه"
                  placeholder="مثلاً مشکی، ۱۲۸ گیگابایت"
                  value={variant.name}
                  onChange={(event) => updateVariant(variant.key, 'name', event.target.value)}
                  error={errors[`variants.${index}.name`]}
                  disabled={isPending}
                />
                {namedColors.length > 0 && (
                  <Select
                    label={optionLabels.color}
                    value={variant.color}
                    onChange={(event) => updateVariant(variant.key, 'color', event.target.value)}
                    error={errors[`variants.${index}.color`]}
                    disabled={isPending}
                  >
                    <option value="">بدون رنگ</option>
                    {namedColors.map((color) => (
                      <option key={color.key} value={color.key}>
                        {color.name}
                      </option>
                    ))}
                  </Select>
                )}
                <Input
                  label={`${optionLabels.size} (اختیاری)`}
                  value={variant.size}
                  onChange={(event) => updateVariant(variant.key, 'size', event.target.value)}
                  error={errors[`variants.${index}.size`]}
                  disabled={isPending}
                />
                <Input
                  label="قیمت فروش (تومان)"
                  inputMode="numeric"
                  value={variant.price}
                  onChange={(event) => updateVariant(variant.key, 'price', event.target.value)}
                  error={errors[`variants.${index}.price`]}
                  disabled={isPending}
                />
                <Input
                  label="قیمت قبل تخفیف (اختیاری)"
                  inputMode="numeric"
                  value={variant.originalPrice}
                  onChange={(event) =>
                    updateVariant(variant.key, 'originalPrice', event.target.value)
                  }
                  error={errors[`variants.${index}.original_price`]}
                  disabled={isPending}
                />
                <Input
                  label="موجودی"
                  inputMode="numeric"
                  value={variant.stock}
                  onChange={(event) => updateVariant(variant.key, 'stock', event.target.value)}
                  error={errors[`variants.${index}.stock`]}
                  disabled={isPending}
                />
              </div>
              {variants.length > 1 && (
                <Button
                  variant="danger"
                  onClick={() => removeVariant(variant.key)}
                  aria-label={`حذف گونهٔ ${(index + 1).toLocaleString('fa-IR')}`}
                  disabled={isPending}
                  className={styles.removeRowButton}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  حذف گونه
                </Button>
              )}
            </fieldset>
          ))}
        </div>
      </Card>

      <Card as="section" aria-labelledby="product-images-title" className={styles.section}>
        <h2 id="product-images-title" className={styles.sectionTitle}>
          تصاویر کالا (اختیاری)
        </h2>

        {(existingImages.length > 0 || imageFiles.length > 0) && (
          <ul className={styles.imageList} aria-label="تصاویر فعلی">
            {existingImages.map((src, index) => (
              <li key={`${src.slice(0, 32)}-${index}`} className={styles.imageItem}>
                <img
                  src={src}
                  alt={`تصویر ${(index + 1).toLocaleString('fa-IR')}`}
                  className={styles.imagePreview}
                />
                <button
                  type="button"
                  aria-label={`حذف تصویر ${(index + 1).toLocaleString('fa-IR')}`}
                  onClick={() => {
                    setExistingImages((prev) => prev.filter((_, itemIndex) => itemIndex !== index))
                    clearError('images')
                  }}
                  disabled={isPending}
                  className={styles.removeImage}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
            {imageFiles.map((file, index) => (
              <li key={`new-${index}-${file.name}`} className={styles.imageItem}>
                <PhotoPreview file={file} />
              </li>
            ))}
          </ul>
        )}

        {remainingSlots > 0 ? (
          <FileInput
            label="انتخاب تصویر کالا"
            accept={acceptedProductImageTypes.join(',')}
            multiple
            maxFiles={remainingSlots}
            maxSizeBytes={maxProductImageBytes}
            hint={`JPG، PNG یا WebP — حداکثر ${remainingSlots.toLocaleString('fa-IR')} تصویر و هر کدام تا ۲۰۰ کیلوبایت. در صورت انتخاب نکردن، تصویر پیش‌فرض نمایش داده می‌شود.`}
            error={errors.images}
            disabled={isPending}
            onFilesChange={(files) => {
              setImageFiles(files)
              clearError('images')
            }}
          />
        ) : (
          <p className={styles.hint}>
            تصاویر فعلی حفظ می‌شوند. برای افزودن تصویر جدید، باید کمتر از{' '}
            {maxProductImages.toLocaleString('fa-IR')} تصویر باقی بماند.
          </p>
        )}
      </Card>

      <div className={styles.actions}>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'در حال ذخیره...' : submitLabel}
        </Button>
        <ButtonLink to="/seller/products" variant="secondary">
          انصراف
        </ButtonLink>
      </div>
    </form>
  )
}
