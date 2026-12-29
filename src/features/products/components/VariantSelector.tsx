import type { ProductVariant } from '@/shared/types/models'
import { RadioGroup } from '@/shared/ui/RadioGroup'
import styles from './VariantSelector.module.css'

type VariantSelectorProps = {
  variants: ProductVariant[]
  value: string
  onChange: (id: string) => void
}

export function VariantSelector({ variants, value, onChange }: VariantSelectorProps) {
  if (variants.length === 1) {
    return (
      <p>
        مدل <strong>{variants[0].name}</strong>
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
        label: name,
        description: stock === 0 ? 'ناموجود' : undefined,
      }))}
    />
  )
}
