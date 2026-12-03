import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { trackTikTokPageView } from '../utils/tiktokPixel'

const TikTokPixelTracker = () => {
  const { pathname, search } = useLocation()
  const lastPath = useRef('')

  useEffect(() => {
    const path = `${pathname}${search}`
    if (lastPath.current === path) return
    lastPath.current = path
    trackTikTokPageView()
  }, [pathname, search])

  return null
}

export default TikTokPixelTracker
