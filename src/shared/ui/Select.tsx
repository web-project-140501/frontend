import { Check, ChevronDown } from 'lucide-react'
import { useId, useRef, useState, type ComponentProps, type KeyboardEvent } from 'react'
import { Field } from './Field'
import fieldStyles from './Field.module.css'
import styles from './Select.module.css'

type SelectProps = ComponentProps<'select'> & {
  label: string
  error?: string
}

type ListItem = { label: string; selected: boolean; disabled: boolean }

function readItems(select: HTMLSelectElement): ListItem[] {
  return Array.from(select.options, ({ label, selected, disabled }) => ({
    label,
    selected,
    disabled,
  }))
}

// Changes the real select, so its onChange runs as if the browser had changed it.
function choose(select: HTMLSelectElement, index: number) {
  if (index === select.selectedIndex) return
  select.selectedIndex = index
  select.dispatchEvent(new Event('change', { bubbles: true }))
}

function chooseNext(select: HTMLSelectElement, step: 1 | -1) {
  let index = select.selectedIndex + step
  while (select.options[index]?.disabled) index += step
  if (select.options[index]) choose(select, index)
}

function keepInView(element: HTMLElement | null) {
  element?.scrollIntoView?.({ block: 'nearest' })
}

/**
 * A real select that shows our own list instead of the browser's. The list is only for the eyes
 * and the mouse: the select keeps the focus, the keyboard and the value. Phones open their own.
 */
export function Select({ label, error, id, className = '', ref, ...props }: SelectProps) {
  const generatedId = useId()
  const fieldId = id ?? generatedId
  const selectRef = useRef<HTMLSelectElement | null>(null)
  // The list is open while it has items.
  const [items, setItems] = useState<ListItem[] | null>(null)

  function toggle(select: HTMLSelectElement) {
    setItems(items ? null : readItems(select))
  }

  function handleKeyDown(event: KeyboardEvent<HTMLSelectElement>) {
    props.onKeyDown?.(event)
    const select = event.currentTarget

    if (event.key === ' ') toggle(select)
    else if (event.key === 'ArrowDown') chooseNext(select, 1)
    else if (event.key === 'ArrowUp') chooseNext(select, -1)
    else if (items && (event.key === 'Enter' || event.key === 'Escape')) setItems(null)
    else return
    event.preventDefault()
  }

  return (
    <Field id={fieldId} label={label} error={error} title="onBorder">
      <div className={styles.box}>
        <select
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          {...props}
          ref={(node) => {
            selectRef.current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          id={fieldId}
          className={`${fieldStyles.input} ${className}`}
          onMouseDown={(event) => {
            props.onMouseDown?.(event)
            if (event.button !== 0 || window.matchMedia?.('(pointer: coarse)').matches) return
            event.preventDefault()
            event.currentTarget.focus()
            toggle(event.currentTarget)
          }}
          onKeyDown={handleKeyDown}
          onChange={(event) => {
            props.onChange?.(event)
            if (items) setItems(readItems(event.currentTarget))
          }}
          onBlur={(event) => {
            props.onBlur?.(event)
            setItems(null)
          }}
        />
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`${styles.arrow} ${items ? styles.arrowOpen : ''}`}
        />

        {items && (
          <ul
            ref={keepInView}
            aria-hidden="true"
            className={styles.list}
            // Keeps the focus on the select, because losing it closes the list.
            onMouseDown={(event) => event.preventDefault()}
          >
            {items.map((item, index) => (
              <li
                key={index}
                ref={item.selected ? keepInView : undefined}
                className={`${styles.item} ${item.selected ? styles.selected : ''} ${item.disabled ? styles.disabled : ''}`}
                onClick={() => {
                  if (item.disabled || !selectRef.current) return
                  choose(selectRef.current, index)
                  setItems(null)
                }}
              >
                {item.label}
                {item.selected && <Check size={16} />}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  )
}
