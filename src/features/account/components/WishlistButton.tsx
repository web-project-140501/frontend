import { Heart } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router'
import { useWishlist } from '@/features/account/api/useWishlist'
import { useAuth } from '@/features/auth/api/useAuth'
import styles from './WishlistButton.module.css'

type WishlistButtonProps = {
  productId: string
  productTitle: string
  className?: string
}

export function WishlistButton({ productId, productTitle, className = '' }: WishlistButtonProps) {
  const { user } = useAuth()
  const { isInWishlist, addToWishlist, removeFromWishlist } = useWishlist()
  const navigate = useNavigate()
  const location = useLocation()
  const isSaved = isInWishlist(productId)

  function toggle() {
    if (!user) navigate('/login', { state: { from: location.pathname + location.search } })
    else if (isSaved) removeFromWishlist(productId)
    else addToWishlist(productId)
  }

  return (
    <button
      type="button"
      aria-label={`علاقه‌مندی: ${productTitle}`}
      aria-pressed={isSaved}
      onClick={toggle}
      className={`${styles.button} ${className}`}
    >
      <Heart size={18} aria-hidden="true" />
    </button>
  )
}
