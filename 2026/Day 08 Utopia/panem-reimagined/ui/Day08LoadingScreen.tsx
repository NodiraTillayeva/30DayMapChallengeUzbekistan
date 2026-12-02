import { useRef } from 'react'
import { Day08FireGlow } from './Day08FireGlow'
import { Day08LoaderFire } from './Day08LoaderFire'
import styles from './Day08LoadingScreen.module.css'

type Day08LoadingScreenProps = {
  active?: boolean
}

export function Day08LoadingScreen({ active = true }: Day08LoadingScreenProps) {
  const wordRef = useRef<HTMLHeadingElement>(null)

  return (
    <section
      className={styles.loading}
      data-active={active}
      role="status"
      aria-live="polite"
      aria-label="Loading Utopia"
      aria-hidden={!active}
    >
      <Day08FireGlow targetRef={wordRef} />
      <Day08LoaderFire targetRef={wordRef} />
      <h1 ref={wordRef} className={styles.word}>UTOPIA</h1>
    </section>
  )
}
