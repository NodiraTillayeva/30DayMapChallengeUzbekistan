import { useCallback, useState } from 'react'
import { Day08BackButton, Day08TitleCard } from './Day08Chrome'
import { Day08DistrictScene } from './Day08DistrictScene'
import { Day08InfoButton, Day08InfoPanel } from './Day08Info'
import { Day08LoadingScreen } from './Day08LoadingScreen'
import styles from './Day08Page.module.css'
import { useDismissiblePanel } from './useDismissiblePanel'
import { useDay08LoaderLifecycle } from './useDay08LoaderLifecycle'

export function Day08Page() {
  const infoPanel = useDismissiblePanel()
  const [previewOpen, setPreviewOpen] = useState(false)
  const { loaderActive, loaderMounted } = useDay08LoaderLifecycle()
  const handlePreviewChange = useCallback((open: boolean) => setPreviewOpen(open), [])

  return (
    <main
      className={styles.page}
      data-day-page="8"
      data-preview-open={previewOpen ? 'true' : 'false'}
      aria-busy={loaderActive}
    >
      <Day08DistrictScene onPreviewChange={handlePreviewChange} />
      {loaderMounted && <Day08LoadingScreen active={loaderActive} />}
      {!loaderMounted && !previewOpen && (
        <>
          <Day08BackButton />
          <Day08InfoButton
            buttonRef={infoPanel.buttonRef}
            open={infoPanel.open}
            onToggle={infoPanel.toggle}
          />
          {infoPanel.open && (
            <Day08InfoPanel panelRef={infoPanel.panelRef} onClose={infoPanel.close} />
          )}
          <Day08TitleCard />
        </>
      )}
    </main>
  )
}
