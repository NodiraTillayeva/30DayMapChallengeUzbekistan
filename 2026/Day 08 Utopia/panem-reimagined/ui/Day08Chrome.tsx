import { DAY08_TITLE_CARD } from './day08PageContent'
import styles from './Day08Page.module.css'

export function Day08BackButton() {
  return (
    <button
      type="button"
      className={styles.back}
      aria-label="Go back"
      onClick={() => window.history.back()}
    >
      <span aria-hidden="true" />
    </button>
  )
}

export function Day08TitleCard() {
  const { day, eyebrow, title, titleId } = DAY08_TITLE_CARD

  return (
    <header className={styles.titleCard} aria-labelledby={titleId}>
      <span className={styles.titleIndex} aria-hidden="true">{day}</span>
      <div className={styles.titleBody}>
        <span className={styles.titleEyebrow}>{eyebrow}</span>
        <h1 className={styles.pageTitle} id={titleId}>{title}</h1>
      </div>
    </header>
  )
}
