import type { ProductColor, ProductVariant } from '@/shared/types/models'
import { RadioGroup } from '@/shared/ui/RadioGroup'
import styles from './VariantSelector.module.css'

type VariantSelectorProps = {
  colors: ProductColor[]
  variants: ProductVariant[]
  value: string
  onChange: (id: string) => void
}

export function VariantSelector({ colors, variants, value, onChange }: VariantSelectorProps) {
  function modelName(name: string) {
    // Some names include a size. Match only a full color name, never its position.
    const color = colors.find((item) => name === item.name || name.startsWith(item.name + '،'))
    if (!color) return name
    return (
      <>
        <span className={styles.swatch} aria-hidden="true" style={{ backgroundColor: color.hex }} />
        {name}
      </>
    )
  }
  if (variants.length === 1) {
    return (
      <p>
        مدل <strong>{modelName(variants[0].name)}</strong>
      </p>
    )
  }

  return (
    <RadioGroup
      className={styles.models}
      label="انتخاب مدل"
      value={value}
      onChange={onChange}
      options={variants.map(({ id, name, stock }) => ({
        value: id,
        label: modelName(name),
        extra: stock === 0 ? <span className={styles.unavailable}>ناموجود</span> : undefined,
      }))}
    />
  )
}
