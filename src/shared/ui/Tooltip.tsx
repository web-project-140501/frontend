import {
  cloneElement,
  useId,
  useState,
  type HTMLAttributes,
  type PointerEvent,
  type ReactElement,
} from 'react'
import { createPortal } from 'react-dom'
import styles from './Tooltip.module.css'

type TooltipProps = {
  text: string
  // The one button or link that the tooltip explains.
  children: ReactElement<HTMLAttributes<HTMLElement>>
}

const GAP = 8
// Below this much free space under the button, the tooltip opens above it.
const NEEDED_SPACE = 80

function showNextTo(trigger: HTMLElement, tooltip: HTMLElement) {
  const box = trigger.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const opensBelow = clientHeight - box.bottom > NEEDED_SPACE

  tooltip.dataset.side = opensBelow ? 'bottom' : 'top'
  tooltip.style.top = opensBelow ? `${box.bottom + GAP}px` : 'auto'
  tooltip.style.bottom = opensBelow ? 'auto' : `${clientHeight - box.top + GAP}px`
  tooltip.togglePopover(true)

  // Centered on the button, but never outside the window. Its width is known only once it shows.
  const centered = box.left + box.width / 2 - tooltip.offsetWidth / 2
  const lastFit = clientWidth - tooltip.offsetWidth - GAP
  tooltip.style.left = `${Math.max(GAP, Math.min(centered, lastFit))}px`
}

/** Shows a short text next to a button or link on hover and keyboard focus. */
export function Tooltip({ text, children }: TooltipProps) {
  const id = useId()
  const [tooltip, setTooltip] = useState<HTMLDivElement | null>(null)
  const trigger = children.props

  function open(element: HTMLElement) {
    if (tooltip) showNextTo(element, tooltip)
  }

  function close() {
    tooltip?.togglePopover(false)
  }

  return (
    <>
      {cloneElement(children, {
        // A screen reader already reads the label, so it should not hear the same text twice.
        'aria-describedby': trigger['aria-label'] === text ? trigger['aria-describedby'] : id,
        onPointerEnter: (event: PointerEvent<HTMLElement>) => {
          trigger.onPointerEnter?.(event)
          if (event.pointerType !== 'touch') open(event.currentTarget)
        },
        onPointerLeave: (event) => {
          trigger.onPointerLeave?.(event)
          close()
        },
        onFocus: (event) => {
          trigger.onFocus?.(event)
          if (event.currentTarget.matches(':focus-visible')) open(event.currentTarget)
        },
        onBlur: (event) => {
          trigger.onBlur?.(event)
          close()
        },
      })}
      {/* A popover is drawn above everything, and the browser closes it on Escape or a click. */}
      {createPortal(
        <div ref={setTooltip} id={id} role="tooltip" popover="auto" className={styles.tooltip}>
          {text}
        </div>,
        document.body,
      )}
    </>
  )
}
