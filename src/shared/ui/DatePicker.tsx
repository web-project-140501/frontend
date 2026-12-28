import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import {
  addJalaliDays,
  addJalaliMonths,
  compareJalali,
  formatJalaliDisplay,
  formatJalaliMonthYear,
  getJalaliMonthLength,
  getPersianWeekday,
  getTodayIso,
  isSameJalali,
  isoToJalali,
  jalaliToIso,
  PERSIAN_WEEKDAYS_SHORT,
  type JalaliDate,
} from './datePickerUtils'
import { Field } from './Field'
import fieldStyles from './Field.module.css'
import styles from './DatePicker.module.css'

type DatePickerProps = {
  label: string
  value?: string
  onChange: (isoDate: string) => void
  min?: string
  max?: string
  placeholder?: string
  disabled?: boolean
  error?: string
  id?: string
  name?: string
  className?: string
}

export function DatePicker({
  label,
  value,
  onChange,
  min,
  max,
  placeholder = 'انتخاب تاریخ',
  disabled = false,
  error,
  id,
  name,
  className = '',
}: DatePickerProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const errorId = `${fieldId}-error`

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const focusedDayRef = useRef<HTMLButtonElement>(null)

  const selectedDate = useMemo(() => isoToJalali(value), [value])
  const minDate = useMemo(() => isoToJalali(min), [min])
  const maxDate = useMemo(() => isoToJalali(max), [max])
  const todayDate = useMemo(() => isoToJalali(getTodayIso())!, [])

  function clampDate(date: JalaliDate) {
    if (minDate && compareJalali(date, minDate) < 0) return minDate
    if (maxDate && compareJalali(date, maxDate) > 0) return maxDate
    return date
  }

  function isOutOfBounds(date: JalaliDate) {
    return !isSameJalali(date, clampDate(date))
  }

  const [isOpen, setIsOpen] = useState(false)
  const [cursor, moveFocus] = useState(selectedDate ?? todayDate)
  // The displayed month follows the focused day, even if the allowed range changes.
  const focusedDate = clampDate(cursor)
  const { jy, jm } = focusedDate

  const monthLength = getJalaliMonthLength(jy, jm)
  const firstWeekday = getPersianWeekday({ jy, jm, jd: 1 })
  const canGoBack = !minDate || compareJalali({ jy, jm, jd: 1 }, minDate) > 0
  const canGoForward = !maxDate || compareJalali({ jy, jm, jd: monthLength }, maxDate) < 0
  const cells: (JalaliDate | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: monthLength }, (_, index) => ({ jy, jm, jd: index + 1 })),
  ]

  useEffect(() => {
    if (isOpen) focusedDayRef.current?.focus()
  }, [isOpen, focusedDate])

  useEffect(() => {
    if (!isOpen) return

    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [isOpen])

  function openCalendar() {
    if (disabled) return
    moveFocus(selectedDate ?? todayDate)
    setIsOpen(true)
  }

  function closeCalendar(restoreFocus = false) {
    setIsOpen(false)
    if (restoreFocus) {
      triggerRef.current?.focus()
    }
  }

  function selectDate(date: JalaliDate) {
    if (isOutOfBounds(date)) return
    onChange(jalaliToIso(date))
    closeCalendar(true)
  }

  function shiftMonth(delta: -1 | 1) {
    if (delta === -1 ? !canGoBack : !canGoForward) return
    moveFocus(addJalaliMonths(focusedDate, delta))
  }

  function handleGridKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case 'ArrowRight':
        event.preventDefault()
        moveFocus(addJalaliDays(focusedDate, -1))
        break
      case 'ArrowLeft':
        event.preventDefault()
        moveFocus(addJalaliDays(focusedDate, 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        moveFocus(addJalaliDays(focusedDate, -7))
        break
      case 'ArrowDown':
        event.preventDefault()
        moveFocus(addJalaliDays(focusedDate, 7))
        break
      case 'Home': {
        event.preventDefault()
        const weekday = getPersianWeekday(focusedDate)
        moveFocus(addJalaliDays(focusedDate, -weekday))
        break
      }
      case 'End': {
        event.preventDefault()
        const weekday = getPersianWeekday(focusedDate)
        moveFocus(addJalaliDays(focusedDate, 6 - weekday))
        break
      }
      case 'PageUp':
        event.preventDefault()
        shiftMonth(-1)
        break
      case 'PageDown':
        event.preventDefault()
        shiftMonth(1)
        break
      case 'Escape':
        event.preventDefault()
        closeCalendar(true)
        break
      default:
        break
    }
  }

  const isTodayDisabled = isOutOfBounds(todayDate)

  return (
    <Field id={fieldId} label={label} error={error}>
      <div ref={containerRef} className={`${styles.container} ${className}`}>
        {name && <input type="hidden" name={name} value={value ?? ''} />}

        <button
          ref={triggerRef}
          id={fieldId}
          type="button"
          disabled={disabled}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onClick={() => (isOpen ? closeCalendar() : openCalendar())}
          className={`${fieldStyles.input} ${styles.trigger} ${disabled ? styles.triggerDisabled : ''}`}
        >
          <span className={selectedDate ? styles.valueText : styles.placeholder}>
            {selectedDate ? formatJalaliDisplay(selectedDate) : placeholder}
          </span>
          <Calendar size={18} aria-hidden="true" className={styles.icon} />
        </button>

        {isOpen && (
          <div
            role="dialog"
            aria-label={label}
            onKeyDown={handleGridKeyDown}
            className={styles.popover}
          >
            <div className={styles.header}>
              <button
                type="button"
                aria-label="ماه قبل"
                disabled={!canGoBack}
                onClick={() => shiftMonth(-1)}
                className={styles.navButton}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <span className={styles.monthLabel}>{formatJalaliMonthYear(jy, jm)}</span>
              <button
                type="button"
                aria-label="ماه بعد"
                disabled={!canGoForward}
                onClick={() => shiftMonth(1)}
                className={styles.navButton}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
            </div>

            <div className={styles.weekdays} aria-hidden="true">
              {PERSIAN_WEEKDAYS_SHORT.map((day) => (
                <span key={day} className={styles.weekday}>
                  {day}
                </span>
              ))}
            </div>

            <div className={styles.grid} role="grid">
              {cells.map((cell, index) => {
                if (!cell) {
                  return <span key={`empty-${index}`} className={styles.emptyCell} />
                }

                const iso = jalaliToIso(cell)
                const isSelected = isSameJalali(cell, selectedDate)
                const isToday = isSameJalali(cell, todayDate)
                const isFocused = isSameJalali(cell, focusedDate)
                const cellDisabled = isOutOfBounds(cell)

                return (
                  <button
                    key={iso}
                    ref={isFocused ? focusedDayRef : undefined}
                    type="button"
                    tabIndex={isFocused ? 0 : -1}
                    disabled={cellDisabled}
                    aria-disabled={cellDisabled || undefined}
                    aria-pressed={isSelected}
                    aria-label={formatJalaliDisplay(cell)}
                    onClick={() => selectDate(cell)}
                    onFocus={() => moveFocus(cell)}
                    className={`${styles.day} ${isSelected ? styles.selected : ''} ${isToday ? styles.today : ''}`}
                  >
                    {cell.jd.toLocaleString('fa-IR')}
                  </button>
                )
              })}
            </div>

            <div className={styles.footer}>
              <button
                type="button"
                disabled={isTodayDisabled}
                onClick={() => selectDate(todayDate)}
                className={styles.footerButton}
              >
                امروز
              </button>
              <button
                type="button"
                disabled={!selectedDate}
                onClick={() => {
                  onChange('')
                  closeCalendar(true)
                }}
                className={styles.footerButton}
              >
                پاک کردن
              </button>
            </div>
          </div>
        )}
      </div>
    </Field>
  )
}
