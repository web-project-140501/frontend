import { Button } from './Button'
import { EmptyState } from './EmptyState'

type ErrorStateProps = {
  title?: string
  onRetry: () => void
}

export function ErrorState({ title = 'اطلاعات بارگذاری نشد', onRetry }: ErrorStateProps) {
  return (
    <div role="alert">
      <EmptyState title={title} description="اتصال اینترنت را بررسی کنید و دوباره امتحان کنید.">
        <Button onClick={onRetry}>تلاش دوباره</Button>
      </EmptyState>
    </div>
  )
}
