import { Truck, Zap } from 'lucide-react'
import type { ShippingMethod } from '@/features/cart/utils/totals'
import { RadioGroup } from '@/shared/ui/RadioGroup'
import { Toman } from '@/shared/ui/Toman'
import type { Checkout, CheckoutChoices } from '../api/checkoutApi'
import { AddressPicker } from './AddressPicker'

type ShippingStepProps = {
  checkout: Checkout
  choices: CheckoutChoices
  onChange: (changes: Partial<CheckoutChoices>) => void
  isPickingAddress: boolean
  onPickingAddressChange: (isPicking: boolean) => void
}

export function ShippingStep({
  checkout,
  choices,
  onChange,
  isPickingAddress,
  onPickingAddressChange,
}: ShippingStepProps) {
  return (
    <>
      <AddressPicker
        address={checkout.address}
        isOpen={isPickingAddress}
        onOpenChange={onPickingAddressChange}
        onSelect={(address_id) => onChange({ address_id })}
      />
      <RadioGroup
        variant="cards"
        label="نحوهٔ ارسال"
        value={choices.shipping_method}
        onChange={(value) => onChange({ shipping_method: value as ShippingMethod })}
        options={checkout.shipping_options.map(({ value, label, cost }) => ({
          value,
          label,
          icon: value === 'express' ? Zap : Truck,
          extra: cost === 0 ? 'رایگان' : <Toman amount={cost} />,
        }))}
      />
    </>
  )
}
