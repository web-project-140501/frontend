import { useEffect, useState } from 'react'
import { useLocation } from 'react-router'

const hideDistance = 300
const showDistance = 8

export function useScrollingDown() {
  const { key } = useLocation()
  const [lastTurn, setLastTurn] = useState({ isDown: false, locationKey: '' })

  useEffect(() => {
    let isDown = false
    let turningPoint = window.scrollY

    function handleScroll() {
      const position = Math.max(window.scrollY, 0)
      turningPoint = isDown ? Math.max(turningPoint, position) : Math.min(turningPoint, position)

      const distance = Math.abs(position - turningPoint)
      const hasTurned = isDown
        ? position === 0 || distance >= showDistance
        : distance >= hideDistance
      if (!hasTurned) return

      isDown = !isDown
      turningPoint = position
      setLastTurn({ isDown, locationKey: key })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [key])

  const hasTurnedHere = lastTurn.locationKey === key
  return { isScrollingDown: hasTurnedHere && lastTurn.isDown, hasTurnedHere }
}
