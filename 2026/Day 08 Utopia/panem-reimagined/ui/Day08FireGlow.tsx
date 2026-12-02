import { useEffect, useRef, type RefObject } from 'react'
import styles from './Day08LoadingScreen.module.css'
import { DAY08_GLOW } from './day08LoaderConfig'

type Day08FireGlowProps = {
  targetRef: RefObject<HTMLHeadingElement | null>
}

export function Day08FireGlow({ targetRef }: Day08FireGlowProps) {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = layerRef.current
    const word = targetRef.current
    if (!layer || !word) return

    const positionGlows = () => {
      const layerBounds = layer.getBoundingClientRect()
      const wordBounds = word.getBoundingClientRect()
      const spot = layer.querySelector<HTMLElement>(`[data-day08-glow]`)
      if (!spot) return
      spot.style.left = `${wordBounds.left - layerBounds.left + wordBounds.width * DAY08_GLOW.x}px`
      spot.style.top = `${wordBounds.top - layerBounds.top + wordBounds.height * DAY08_GLOW.y}px`
      spot.style.width = `${wordBounds.height * DAY08_GLOW.radiusX}px`
      spot.style.height = `${wordBounds.height * DAY08_GLOW.radiusY}px`
      spot.style.opacity = `${DAY08_GLOW.strength}`
    }

    const observer = new ResizeObserver(positionGlows)
    observer.observe(word)
    positionGlows()
    window.addEventListener('resize', positionGlows)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', positionGlows)
    }
  }, [targetRef])

  return (
    <div ref={layerRef} className={styles.glowLayer} aria-hidden="true">
      <span className={styles.glowSpot} data-day08-glow />
    </div>
  )
}
