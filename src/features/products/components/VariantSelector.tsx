import type { ProductColor, ProductVariant } from '@/shared/types/models'
import { optionLabels } from '@/shared/types/options'
import { RadioGroup } from '@/shared/ui/RadioGroup'
import { getOptionRows } from '../utils/variantOptions'
import styles from './VariantSelector.module.css'

type VariantSelectorProps = {
  colors: ProductColor[]
  variants: ProductVariant[]
  value: string
  onChange: (id: string) => void
}

const unavailable = <span className={styles.unavailable}>ناموجود</span>

export function VariantSelector({ colors, variants, value, onChange }: VariantSelectorProps) {
  if (variants.length === 1) {
    return (
      <p>
        مدل <strong>{variants[0].name}</strong>
      </p>
    )
  }

  const selectedVariant = variants.find(({ id }) => id === value)
  const rows = selectedVariant ? getOptionRows(variants, selectedVariant) : []
  if (!rows.length) {
    return (
      <RadioGroup
        className={styles.models}
        label="انتخاب مدل"
        value={value}
        onChange={onChange}
        options={variants.map(({ id, name, stock }) => ({
          value: id,
          label: name,
          extra: stock <= 0 ? unavailable : undefined,
        }))}
      />
    )
  }

  function colorLabel(name: string, soldOut: boolean) {
    return (
      <>
        <span
          className={`${styles.swatch} ${soldOut ? styles.soldOut : ''}`}
          style={{ backgroundColor: colors.find((color) => color.name === name)?.hex }}
          title={name}
          aria-hidden="true"
        />
        <span className="visually-hidden">
          {name}
          {soldOut && ' ناموجود'}
        </span>
      </>
    )
  }

  return (
    <div className={styles.groups}>
      {rows.map(({ type, selected, values }) => {
        const label = optionLabels[type]
        const isColor = type === 'color'
        return (
          <RadioGroup
            key={type}
            className={isColor ? styles.colors : styles.models}
            label={isColor ? `${label}: ${selected}` : label}
            value={selected}
            onChange={(next) => {
              const option = values.find((item) => item.value === next)
              if (option) onChange(option.variantId)
            }}
            options={values.map(({ value, soldOut }) => ({
              value,
              label: isColor ? colorLabel(value, soldOut) : value,
              extra: soldOut && !isColor ? unavailable : undefined,
            }))}
          />
        )
      })}
    </div>
  )
}
