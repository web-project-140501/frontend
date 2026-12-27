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

function isOutOfBounds(date: JalaliDate, min: JalaliDate | null, max: JalaliDate | null) {
  if (min && compareJalali(date, min) < 0) return true
  if (max && compareJalali(date, max) > 0) return true
  return false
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
  const dayRefs = useRef<Map<string, HTMLButtonElement>>(new Map())

  const selectedDate = useMemo(() => isoToJalali(value), [value])
  const minDate = useMemo(() => isoToJalali(min), [min])
  const maxDate = useMemo(() => isoToJalali(max), [max])
  const todayDate = useMemo(() => isoToJalali(getTodayIso())!, [])

  const [isOpen, setIsOpen] = useState(false)
  const [viewDate, setViewDate] = useState<JalaliDate>(() => selectedDate ?? todayDate)
  const [focusedDate, setFocusedDate] = useState<JalaliDate>(() => selectedDate ?? todayDate)

  const monthLength = getJalaliMonthLength(viewDate.jy, viewDate.jm)
  const firstWeekday = getPersianWeekday({ jy: viewDate.jy, jm: viewDate.jm, jd: 1 })
  const cells: (JalaliDate | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: monthLength }, (_, index) => ({
      jy: viewDate.jy,
      jm: viewDate.jm,
      jd: index + 1,
    })),
  ]

  useEffect(() => {
    if (!isOpen) return
    const key = jalaliToIso(focusedDate)
    dayRefs.current.get(key)?.focus()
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
    const initial = selectedDate ?? todayDate
    setViewDate(initial)
    setFocusedDate(initial)
    setIsOpen(true)
  }

  function closeCalendar(restoreFocus = false) {
    setIsOpen(false)
    if (restoreFocus) {
      triggerRef.current?.focus()
    }
  }

  function moveFocus(next: JalaliDate) {
    setFocusedDate(next)
    setViewDate({ jy: next.jy, jm: next.jm, jd: 1 })
  }

  function selectDate(date: JalaliDate) {
    if (isOutOfBounds(date, minDate, maxDate)) return
    onChange(jalaliToIso(date))
    closeCalendar(true)
  }

  function shiftMonth(delta: number) {
    const next = addJalaliMonths(viewDate, delta)
    setViewDate(next)
    setFocusedDate(next)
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

  const isTodayDisabled = isOutOfBounds(todayDate, minDate, maxDate)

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
                onClick={() => shiftMonth(-1)}
                className={styles.navButton}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
              <span className={styles.monthLabel}>
                {formatJalaliMonthYear(viewDate.jy, viewDate.jm)}
              </span>
              <button
                type="button"
                aria-label="ماه بعد"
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
                const cellDisabled = isOutOfBounds(cell, minDate, maxDate)

                return (
                  <button
                    key={iso}
                    ref={(node) => {
                      if (node) dayRefs.current.set(iso, node)
                      else dayRefs.current.delete(iso)
                    }}
                    type="button"
                    tabIndex={isFocused ? 0 : -1}
                    disabled={cellDisabled}
                    aria-disabled={cellDisabled || undefined}
                    aria-pressed={isSelected}
                    aria-label={formatJalaliDisplay(cell)}
                    onClick={() => selectDate(cell)}
                    onFocus={() => setFocusedDate(cell)}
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
