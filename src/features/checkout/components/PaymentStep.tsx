import { CircleCheck, CircleX, CreditCard, HandCoins } from 'lucide-react'
import { RadioGroup } from '@/shared/ui/RadioGroup'

type PaymentStepProps = {
  succeeds: boolean
  onSucceedsChange: (succeeds: boolean) => void
}

export function PaymentStep({ succeeds, onSucceedsChange }: PaymentStepProps) {
  return (
    <>
      {/* An order does not save its payment method yet, so there is only one to choose. */}
      <RadioGroup
        variant="cards"
        label="روش پرداخت"
        defaultValue="online"
        options={[
          { value: 'online', label: 'پرداخت آنلاین', icon: CreditCard },
          {
            value: 'on_delivery',
            label: 'پرداخت در محل',
            description: 'فعلاً فعال نیست.',
            icon: HandCoins,
            disabled: true,
          },
        ]}
      />
      {/* There is no real payment, so the user chooses its result. */}
      <RadioGroup
        variant="cards"
        label="این پرداخت آزمایشی است. نتیجه‌اش را انتخاب کنید."
        value={succeeds ? 'paid' : 'failed'}
        onChange={(value) => onSucceedsChange(value === 'paid')}
        options={[
          { value: 'paid', label: 'پرداخت موفق', icon: CircleCheck },
          { value: 'failed', label: 'پرداخت ناموفق', icon: CircleX },
        ]}
      />
    </>
  )
}
