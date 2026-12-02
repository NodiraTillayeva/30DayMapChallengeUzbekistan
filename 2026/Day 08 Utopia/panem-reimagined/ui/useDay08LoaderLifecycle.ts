import { useEffect, useState } from 'react'
import {
  DAY08_LOADER_DURATION_MS,
  DAY08_LOADER_FADE_MS,
  DAY08_PAGE_TITLE,
  DAY08_THEME_COLOR,
} from './day08LoaderConfig'

export function useDay08LoaderLifecycle() {
  const [loaderActive, setLoaderActive] = useState(true)
  const [loaderMounted, setLoaderMounted] = useState(true)

  useEffect(() => {
    const previousTitle = document.title
    const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')

    document.title = DAY08_PAGE_TITLE
    themeColor?.setAttribute('content', DAY08_THEME_COLOR)

    let unmountTimer = 0
    const fadeTimer = window.setTimeout(() => {
      setLoaderActive(false)
      unmountTimer = window.setTimeout(() => setLoaderMounted(false), DAY08_LOADER_FADE_MS)
    }, DAY08_LOADER_DURATION_MS)

    return () => {
      window.clearTimeout(fadeTimer)
      window.clearTimeout(unmountTimer)
      document.title = previousTitle
      themeColor?.setAttribute('content', DAY08_THEME_COLOR)
    }
  }, [])

  return { loaderActive, loaderMounted }
}
