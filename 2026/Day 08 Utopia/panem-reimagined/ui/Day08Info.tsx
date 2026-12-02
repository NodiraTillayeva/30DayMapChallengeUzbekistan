import type { RefObject } from 'react'
import styles from './Day08Page.module.css'

type InfoButtonProps = {
  buttonRef: RefObject<HTMLButtonElement | null>
  open: boolean
  onToggle: () => void
}

export function Day08InfoButton({ buttonRef, open, onToggle }: InfoButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className={styles.infoButton}
      aria-controls="day-08-info"
      aria-label="About the Utopia map"
      aria-expanded={open}
      onClick={onToggle}
    >
      <span className={styles.infoIcon} aria-hidden="true" />
    </button>
  )
}

export function Day08InfoPanel({
  panelRef,
  onClose,
}: {
  panelRef: RefObject<HTMLElement | null>
  onClose: () => void
}) {
  return (
    <aside
      ref={panelRef}
      id="day-08-info"
      className={styles.infoPanel}
      role="dialog"
      aria-labelledby="day-08-info-title"
      tabIndex={0}
    >
      <header>
        <h2 id="day-08-info-title">Utopia</h2>
        <button type="button" aria-label="Close information" onClick={onClose}>
          <span className={styles.closeIcon} aria-hidden="true" />
        </button>
      </header>
      <p>
        Inspired by The Hunger Games, this map reimagines Uzbekistan as Panem. Real regional
        borders frame thirteen fictional districts, each with its own trade and print. The Capitol
        is the only place that looks like a utopia.
      </p>
    </aside>
  )
}
