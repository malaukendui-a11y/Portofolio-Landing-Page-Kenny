'use client'

import { useEffect, useRef, useState, type ComponentProps } from 'react'
import type { ProjectVideo } from '@/content/projects'
import { useLang } from '@/lib/i18n'
import { useSaveData } from '@/lib/useCapabilities'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { PauseIcon, PlayIcon } from '@/components/ui/icons'

/**
 * A project card's cover loop (DECISIONS 2026-11-28, cover video: promo). The video sits inside the cover
 * button, so a click still opens the gallery; it is muted, has no controls and is `aria-hidden` (the
 * button carries the name). Nothing loads before it first plays (its sources are rendered then, and
 * `preload="none"`), and it plays only
 * while on screen and the tab is visible. It moves for more than five seconds, so it has its own
 * Pause / Play button on the cover's corner (WCAG 2.2.2, as the logo rows): an icon in a 44 px
 * circle, named by `aria-label`, so it hides as little of the picture as it can. Under reduced motion it never
 * plays: the poster, a still from the loop, stands in and the button is not shown. Under Save-Data
 * (`navigator.connection.saveData`) it does not start on its own either: the poster stays and the
 * button offers "Play video" (`aria-pressed` true) until the visitor chooses (DECISIONS 2026-11-28,
 * cover video: data saver).
 */
export function CoverVideo({
  video,
  button,
}: {
  video: ProjectVideo
  /** Props of the cover button (name, click, classes); its child is the video. */
  button: Omit<ComponentProps<'button'>, 'children' | 'type'>
}) {
  const { t } = useLang()
  const reduced = useReducedMotion()
  const saveData = useSaveData()
  // The visitor's own choice; until they make one, Save-Data decides (paused) and otherwise it plays.
  const [choice, setChoice] = useState<boolean | null>(null)
  const paused = choice ?? saveData
  const [idle, setIdle] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const loadedRef = useRef(false)
  const wantsPlay = !reduced && !paused && !idle
  // The <source> children appear only once the loop first has to play, so no engine can fetch a byte
  // before then: Playwright's Windows WebKit loads the whole file at page load despite
  // `preload="none"` (DECISIONS 2026-11-28, cover video: sources on first play). Set during render
  // (state from an earlier render), never reset: once fetched, the file stays.
  const [armed, setArmed] = useState(false)
  if (wantsPlay && !armed) setArmed(true)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    let offscreen = true
    const sync = () => setIdle(offscreen || document.hidden)
    const observer = new IntersectionObserver(
      (entries) => {
        // A busy main thread delivers several changes in one callback, oldest first: read the newest.
        offscreen = !entries[entries.length - 1].isIntersecting
        sync()
      },
      { threshold: 0.25 },
    )
    observer.observe(root)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  useEffect(() => {
    const element = videoRef.current
    if (!element) return
    if (!wantsPlay || !armed) {
      if (!element.paused) element.pause()
      return
    }
    // The sources were just added: select one now (the spec does it on insertion; load() makes it
    // certain in every engine). Once only, or the loop would restart from the start.
    if (!loadedRef.current) {
      loadedRef.current = true
      element.load()
    }
    element.muted = true
    // A refused play (an autoplay policy, iOS Low Power Mode) leaves the poster showing: the button
    // must then offer Play, not Pause. An AbortError is our own pause() interrupting it: ignore it.
    element.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === 'NotAllowedError') setChoice(true)
    })
  }, [wantsPlay, armed])

  return (
    <div ref={rootRef} className="relative">
      <button type="button" {...button}>
        <video
          ref={videoRef}
          width={video.width}
          height={video.height}
          poster={video.poster}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
          data-cover-video=""
          data-paused={paused || undefined}
          className="block h-auto w-full"
        >
          {armed && (
            <>
              <source src={video.src} type="video/mp4" media="(min-width: 1024px)" />
              <source src={video.srcSmall} type="video/mp4" />
            </>
          )}
        </video>
      </button>
      {!reduced && (
        <button
          type="button"
          aria-pressed={paused}
          aria-label={paused ? t.projects.videoPlay : t.projects.videoPause}
          title={paused ? t.projects.videoPlay : t.projects.videoPause}
          onClick={() => setChoice(!paused)}
          className="absolute right-3 bottom-3 inline-flex size-11 items-center justify-center rounded-pill border border-hairline bg-ink-900/80 text-fg backdrop-blur-sm transition-colors duration-fast ease-out hover:border-fg-muted"
        >
          {paused ? <PlayIcon size={14} /> : <PauseIcon size={14} />}
        </button>
      )}
    </div>
  )
}
