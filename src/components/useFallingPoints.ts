import { useState } from 'react'

// Sample once per scene so clock updates and search edits never move the artwork.
export function useFallingPoints(count: number) {
  const [points] = useState(() =>
    Array.from({ length: count }, () => ({
      x: Math.floor(Math.random() * 560),
      y: Math.floor(Math.random() * 88),
      animationDelay: `-${Math.random() * 9}s`,
      animationDuration: `${5 + Math.random() * 4}s`
    }))
  )
  return points
}
