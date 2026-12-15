/**
 * Site-wide facts and flags — PRD Appendix A, §7 F-10/F-11, §12.
 * Nullable fields are owner inputs still pending (PRD §12); components must
 * hide the related control while the value is null.
 */
import type { Lang } from './types'

export const site = {
  name: 'Ananda Kenny Esqiel Bisaratua',
  brand: 'Ananda Kenny',
  /**
   * Production URL: the custom domain, live since v1.2 (PRD §12.8); the old Vercel production
   * address redirects here (next.config.ts). `NEXT_PUBLIC_SITE_URL` still overrides it at build
   * time (lib/seo.ts).
   */
  url: 'https://anandakenny.my.id',
  /** OpenGraph locales (`og:locale` / `og:locale:alternate`) per language. */
  ogLocale: { en: 'en_ID', id: 'id_ID' } satisfies Record<Lang, string>,
  defaultLang: 'en' as Lang,
  email: 'malaukendui@gmail.com',
  whatsapp: {
    display: '+62 877-2005-2003',
    number: '6287720052003',
    url: 'https://wa.me/6287720052003',
  },
  github: {
    handle: 'malaukendui-a11y',
    url: 'https://github.com/malaukendui-a11y',
  },
  /** PRD §12.5 — pending. */
  linkedin: null as string | null,
  /**
   * PRD §12.4 (v1.1 content): the CV under /public/cv, named by month and language
   * (`kenny-cv-YYYY-MM-<lang>.pdf`); a new version gets a new file name. Since v1.1 there is one
   * CV, in Indonesian, in both languages of the site; since v1.2 it is the owner's general CV of
   * December 2026. The CV controls render only while this is set.
   */
  cvUrl: '/cv/kenny-cv-2026-12-id.pdf' as string | null,
  /** Language of the CV file: every CV link carries it as `hreflang`. */
  cvLang: 'id' as Lang,
  /** `countryCode` is ISO 3166-1 alpha-2, for structured data (JSON-LD `addressCountry`). */
  location: { city: 'East Jakarta', country: 'Indonesia', countryCode: 'ID' },
  /**
   * PRD F-11: a single flag drives the "Open to work" badge. `since` = YYYY-MM, printed after the
   * label when set; null since v1.2, as a month read as a stale date (the label says "now").
   */
  availability: { open: true, since: null as string | null },
  /** Used for the footer copyright. */
  launchYear: 2026,
} as const

export type Site = typeof site

/** wa.me deep link with a language-specific prefilled message (PRD F-10). */
export function whatsappHref(prefill: string): string {
  return `${site.whatsapp.url}?text=${encodeURIComponent(prefill)}`
}
