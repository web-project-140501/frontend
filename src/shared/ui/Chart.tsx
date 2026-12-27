import { useState } from 'react'
import styles from './Chart.module.css'

export type ChartDatum = {
  label: string
  value: number
}

export type ChartType = 'bar' | 'line'

type ChartProps = {
  title: string
  data: ChartDatum[]
  type?: ChartType
  unit?: string
  formatValue?: (value: number) => string
  emptyText?: string
  className?: string
}

const VIEW_WIDTH = 560
const VIEW_HEIGHT = 240
const PAD_TOP = 16
const PAD_BOTTOM = 38
const PAD_LEFT = 16
const PAD_RIGHT = 68
const PLOT_WIDTH = VIEW_WIDTH - PAD_LEFT - PAD_RIGHT
const PLOT_HEIGHT = VIEW_HEIGHT - PAD_TOP - PAD_BOTTOM
const BASELINE_Y = PAD_TOP + PLOT_HEIGHT
const TICK_COUNT = 4

const defaultFormatValue = (value: number) => value.toLocaleString('fa-IR')

function formatTickValue(value: number, formatter: (val: number) => string) {
  return formatter(Math.round(value))
}

export function Chart({
  title,
  data,
  type = 'bar',
  unit,
  formatValue = defaultFormatValue,
  emptyText = 'داده‌ای برای نمایش وجود ندارد.',
  className = '',
}: ChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  if (data.length === 0) {
    return (
      <figure className={`${styles.figure} ${className}`}>
        <figcaption className={styles.title}>{title}</figcaption>
        <p className={styles.empty}>{emptyText}</p>
      </figure>
    )
  }

  const values = data.map((item) => (Number.isFinite(item.value) ? Math.max(0, item.value) : 0))
  const rawMax = Math.max(...values, 0)
  const scaleMax = rawMax > 0 ? rawMax : 1

  const ticks = Array.from({ length: TICK_COUNT + 1 }, (_, index) => {
    const ratio = index / TICK_COUNT
    return {
      value: rawMax > 0 ? rawMax * ratio : ratio * 4,
      y: BASELINE_Y - PLOT_HEIGHT * ratio,
    }
  })

  // Categories flow from inline-start (right) to inline-end (left) for Persian RTL reading order.
  const stepWidth = PLOT_WIDTH / data.length
  const points = data.map((item, index) => {
    const value = values[index]
    const cx =
      data.length === 1
        ? PAD_LEFT + PLOT_WIDTH / 2
        : PAD_LEFT + PLOT_WIDTH - stepWidth * (index + 0.5)
    const cy = BASELINE_Y - (value / scaleMax) * PLOT_HEIGHT
    const barWidth = Math.min(40, stepWidth * 0.62)

    return {
      index,
      label: item.label,
      value,
      cx,
      cy,
      barWidth,
      barHeight: Math.max(0, BASELINE_Y - cy),
      leftPercent: ((cx - stepWidth / 2) / VIEW_WIDTH) * 100,
      widthPercent: (stepWidth / VIEW_WIDTH) * 100,
    }
  })

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.cx} ${point.cy}`)
    .join(' ')

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].cx} ${BASELINE_Y} L ${points[0].cx} ${BASELINE_Y} Z`
      : ''

  const activeDatum = activeIndex !== null ? points[activeIndex] : null

  return (
    <figure className={`${styles.figure} ${className}`}>
      <div className={styles.header}>
        <figcaption className={styles.title}>{title}</figcaption>
        <div className={styles.tooltipSlot} aria-live="polite">
          {activeDatum ? (
            <span className={styles.tooltip}>
              {activeDatum.label}: {formatValue(activeDatum.value)}
              {unit ? ` ${unit}` : ''}
            </span>
          ) : unit ? (
            <span className={styles.unit}>واحد: {unit}</span>
          ) : null}
        </div>
      </div>

      <div className={styles.chartArea} onMouseLeave={() => setActiveIndex(null)}>
        <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} aria-hidden="true" className={styles.svg}>
          {ticks.map((tick, index) => (
            <g key={index}>
              <line
                x1={PAD_LEFT}
                y1={tick.y}
                x2={VIEW_WIDTH - PAD_RIGHT}
                y2={tick.y}
                className={styles.gridLine}
              />
              <text
                x={VIEW_WIDTH - PAD_RIGHT + 10}
                y={tick.y + 4}
                textAnchor="start"
                direction="ltr"
                className={styles.axisText}
              >
                {rawMax > 0 ? formatTickValue(tick.value, formatValue) : formatValue(0)}
              </text>
            </g>
          ))}

          {type === 'bar' &&
            points.map((point) => (
              <rect
                key={point.index}
                x={point.cx - point.barWidth / 2}
                y={point.cy}
                width={point.barWidth}
                height={point.barHeight}
                rx={4}
                className={`${styles.bar} ${activeIndex === point.index ? styles.barActive : ''}`}
              />
            ))}

          {type === 'line' && (
            <>
              {points.length > 1 && <path d={areaPath} className={styles.area} />}
              <path d={linePath} className={styles.line} />
              {points.map((point) => (
                <circle
                  key={point.index}
                  cx={point.cx}
                  cy={point.cy}
                  r={activeIndex === point.index ? 6 : 4}
                  className={`${styles.dot} ${activeIndex === point.index ? styles.dotActive : ''}`}
                />
              ))}
            </>
          )}

          {points.map((point) => (
            <text
              key={`label-${point.index}`}
              x={point.cx}
              y={BASELINE_Y + 22}
              textAnchor="middle"
              className={styles.axisText}
            >
              {point.label}
            </text>
          ))}
        </svg>

        {/* Accessible keyboard/pointer targets sit outside the aria-hidden SVG.
            Physical left/width match SVG viewBox coordinates regardless of document dir. */}
        <div className={styles.hitTargets}>
          {points.map((point) => {
            const summary = `${point.label}: ${formatValue(point.value)}${unit ? ` ${unit}` : ''}`
            return (
              <button
                key={point.index}
                type="button"
                aria-label={summary}
                onMouseEnter={() => setActiveIndex(point.index)}
                onFocus={() => setActiveIndex(point.index)}
                onBlur={() => setActiveIndex(null)}
                className={styles.hitTarget}
                style={{
                  left: `${point.leftPercent}%`,
                  width: `${point.widthPercent}%`,
                }}
              />
            )
          })}
        </div>
      </div>

      <table className="visually-hidden">
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">دسته</th>
            <th scope="col">{unit ? `مقدار (${unit})` : 'مقدار'}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.index}>
              <td>{point.label}</td>
              <td>{formatValue(point.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
