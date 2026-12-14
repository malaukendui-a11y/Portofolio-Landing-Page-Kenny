'use client'

import { site } from '@/content/site'
import { formatMonth, useLang } from '@/lib/i18n'

/**
 * `● Open to work · available now` — driven by site.availability (PRD F-11). The label carries the
 * whole text; ` · <month>` follows only while `since` is set (null since v1.2).
 */
export function AvailabilityBadge({ label }: { label: string }) {
  const { lang } = useLang()
  const { open, since } = site.availability
  if (!open) return null
  return (
    <p className="inline-flex items-center gap-2 rounded-pill border border-hairline px-3 py-1.5 font-mono text-meta-sm md:text-meta">
      <span aria-hidden="true" className="size-2 rounded-pill bg-success" />
      {since ? `${label} · ${formatMonth(since, lang)}` : label}
    </p>
  )
}
