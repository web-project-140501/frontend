type PriceProps = {
  amount: number
  originalAmount?: number
}

function formatToman(amount: number) {
  return `${amount.toLocaleString('fa-IR')} تومان`
}

export function Price({ amount, originalAmount }: PriceProps) {
  return (
    <p>
      {originalAmount !== undefined && (
        <>
          <span className="visually-hidden">قیمت پیش از تخفیف: </span>
          <del>{formatToman(originalAmount)}</del>{' '}
          <span className="visually-hidden">قیمت با تخفیف: </span>
        </>
      )}
      <strong>{formatToman(amount)}</strong>
    </p>
  )
}
