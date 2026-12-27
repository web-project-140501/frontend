import { Upload, X } from 'lucide-react'
import { useId, useState, type ChangeEvent } from 'react'
import { Field } from './Field'
import styles from './FileInput.module.css'

type FileInputProps = {
  label: string
  onFilesChange: (files: File[]) => void
  accept?: string
  multiple?: boolean
  maxSizeBytes?: number
  maxFiles?: number
  disabled?: boolean
  error?: string
  hint?: string
  id?: string
  name?: string
  className?: string
}

function matchesAccept(file: File, accept?: string) {
  if (!accept?.trim()) return true
  const fileName = file.name.toLowerCase()
  const fileType = file.type.toLowerCase()

  return accept.split(',').some((rawRule) => {
    const rule = rawRule.trim().toLowerCase()
    if (!rule) return false
    if (rule.startsWith('.')) return fileName.endsWith(rule)
    if (rule.endsWith('/*')) return fileType.startsWith(rule.slice(0, -1))
    return fileType === rule
  })
}

function formatSizeLimit(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} مگابایت`
  }
  if (bytes >= 1024) {
    return `${Math.round(bytes / 1024).toLocaleString('fa-IR')} کیلوبایت`
  }
  return `${bytes.toLocaleString('fa-IR')} بایت`
}

export function FileInput({
  label,
  onFilesChange,
  accept,
  multiple = false,
  maxSizeBytes,
  maxFiles,
  disabled = false,
  error,
  hint,
  id,
  name,
  className = '',
}: FileInputProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const hintId = `${fieldId}-hint`
  const errorId = `${fieldId}-error`
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [validationError, setValidationError] = useState<string | null>(null)

  const shownError = error ?? validationError ?? undefined
  const describedBy = [hint ? hintId : null, shownError ? errorId : null].filter(Boolean).join(' ')

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files ? Array.from(event.target.files) : []
    // Reset so picking the same file again still triggers onChange.
    event.target.value = ''
    if (picked.length === 0) return

    let nextError: string | null = null
    const valid: File[] = []

    for (const file of picked) {
      if (!matchesAccept(file, accept)) {
        nextError ??= `فرمت فایل «\u2066${file.name}\u2069» مجاز نیست.`
        continue
      }
      if (maxSizeBytes !== undefined && file.size > maxSizeBytes) {
        nextError ??= `حجم فایل «\u2066${file.name}\u2069» بیشتر از ${formatSizeLimit(maxSizeBytes)} است.`
        continue
      }
      valid.push(file)
    }

    let accepted = valid
    if (maxFiles !== undefined && valid.length > maxFiles) {
      accepted = valid.slice(0, maxFiles)
      nextError = `حداکثر ${maxFiles.toLocaleString('fa-IR')} فایل می‌توانید انتخاب کنید.`
    }

    setValidationError(nextError)
    if (accepted.length > 0) {
      setSelectedFiles(accepted)
      onFilesChange(accepted)
    }
  }

  function handleRemove(index: number) {
    const next = selectedFiles.filter((_, fileIndex) => fileIndex !== index)
    setSelectedFiles(next)
    setValidationError(null)
    onFilesChange(next)
  }

  return (
    <Field id={fieldId} label={label} error={shownError}>
      <div className={`${styles.wrapper} ${className}`}>
        <input
          id={fieldId}
          name={name}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={describedBy || undefined}
          onChange={handleChange}
          className="visually-hidden"
        />

        <label
          htmlFor={fieldId}
          aria-hidden="true"
          className={`${styles.trigger} ${shownError ? styles.triggerError : ''} ${disabled ? styles.triggerDisabled : ''}`}
        >
          <Upload size={18} aria-hidden="true" />
          <span>{multiple ? 'انتخاب فایل‌ها' : 'انتخاب فایل'}</span>
        </label>

        {hint && (
          <p id={hintId} className={styles.hint}>
            {hint}
          </p>
        )}

        {selectedFiles.length === 0 ? (
          <p className={styles.empty}>فایلی انتخاب نشده</p>
        ) : (
          <ul className={styles.list}>
            {selectedFiles.map((file, index) => (
              <li key={`${file.name}-${file.size}-${index}`} className={styles.item}>
                <span dir="ltr" className={styles.fileName}>
                  {file.name}
                </span>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`حذف فایل ${file.name}`}
                  onClick={() => handleRemove(index)}
                  className={styles.removeButton}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  )
}
