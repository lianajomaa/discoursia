/**
 * True once the element has scrolled into view (and stays true).
 * With reduced motion, or no IntersectionObserver, it is true at once,
 * so nothing waits to appear.
 */

import { useEffect, useRef, useState } from 'react'

export function prefersStill() {
  return (
    typeof window === 'undefined' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    !('IntersectionObserver' in window)
  )
}

export function useInView(threshold = 0.3) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(prefersStill)

  useEffect(() => {
    const node = ref.current
    if (!node || seen) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true)
          observer.disconnect()
        }
      },
      { threshold }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [seen, threshold])

  return [ref, seen]
}
