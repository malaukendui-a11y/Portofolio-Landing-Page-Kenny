/**
 * Shape shared by content/en.ts and content/id.ts (CLAUDE.md rule 1).
 * A key missing in one language is a type error.
 */
import type { CertificationId } from './certifications'
import type { PolaroidId } from './polaroids'
import type { CtaKind, ProjectId, ProjectStatus } from './projects'
import type { QaArtifactId } from './qa'

export type Lang = 'en' | 'id'

/** A run of text inside a statement; `accent` marks the highlighted phrase. */
export interface StatementPart {
  text: string
  accent?: boolean
}

export interface ServiceCard {
  index: string
  title: string
  description: string
  items: readonly string[]
}

export interface ProjectCopy {
  title: string
  description: string
  role: string
}

export interface TimelineEntry {
  /** Empty string = not yet confirmed by the owner (PRD §12.6); hidden when empty. */
  period: string
  title: string
  org: string
  location: string
  description: string
  bullets: readonly string[]
}

export interface Certification {
  title: string
  issuer: string
  period: string
  scope: string
}

export interface QaArtifact {
  title: string
  caption: string
}

export interface Copy {
  meta: {
    title: string
    description: string
    /**
     * OpenGraph card (PRD F-14): `label` is printed on it as `//  LABEL`; `alt` becomes
     * app/opengraph-image.alt.txt. Exported once, in EN, by scripts/export-og.mjs.
     */
    og: { label: string; alt: string }
  }
  nav: {
    brand: string
    work: string
    about: string
    contact: string
    downloadCv: string
    skipToContent: string
    language: string
    menu: string
    openMenu: string
    closeMenu: string
  }
  hero: {
    name: string
    roles: readonly [string, string]
    availability: string
    socials: { linkedin: string; github: string; whatsapp: string }
    scrollCue: string
    portraitAlt: string
  }
  intro: {
    label: string
    statement: readonly StatementPart[]
    paragraph: string
    seeWork: string
    downloadCv: string
  }
  services: {
    label: string
    heading: string
    cards: readonly [ServiceCard, ServiceCard, ServiceCard]
  }
  /** Tools & stack (components/sections/Stack, DESIGN §4.4a, v1.1). Tool names are data in content/stack.ts. */
  stack: {
    label: string
    heading: string
    /** `{total}` is replaced at render time. */
    summary: string
    /** `{date}` is replaced at render time ("27 Nov 2026"). */
    asOf: string
    /** The graph's accessible name; `{handle}`, `{total}` and `{date}` are replaced at render time. */
    graphLabel: string
    /** Caption under the graph while no square is hovered or tapped. */
    hint: string
    /** Captions for one day; `{n}` and `{date}` are replaced at render time. */
    dayNone: string
    dayOne: string
    dayMany: string
    less: string
    more: string
    /** Name of the graph's scroll region (only while it scrolls). */
    scrollRegion: string
    /** Accessible names of the two logo rows, in `stackRows` order. */
    rows: readonly [string, string]
    pause: string
    play: string
    /** Fixed short month names, January first (not Intl: en-GB writes "Sept"). */
    months: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ]
  }
  projects: {
    label: string
    heading: string
    roleLabel: string
    stackLabel: string
    /** `{title}` is replaced at render time. */
    openScreenshots: string
    /** The cover video's Pause / Play button (WCAG 2.2.2). */
    videoPause: string
    videoPlay: string
    status: Record<ProjectStatus, string>
    cta: Record<CtaKind, string>
    items: Record<ProjectId, ProjectCopy>
  }
  qa: {
    label: string
    heading: string
    statement: string
    paragraph: string
    artifacts: Record<QaArtifactId, QaArtifact>
  }
  experience: {
    label: string
    heading: string
    educationHeading: string
    work: TimelineEntry
    education: TimelineEntry
    /** Rendered in the Education column under the degree (v1.1 content). */
    selfStudy: TimelineEntry
  }
  certifications: {
    label: string
    heading: string
    /** `{title}` is replaced at render time. */
    openCertificate: string
    certificateNo: string
    verify: string
    /** Label of the scope row in the coverflow caption (v1.1). */
    scope: string
    /** Coverflow carousel (components/ui/CoverflowCarousel, DESIGN §4.8, v1.1). */
    carousel: {
      /** The carousel region's name. */
      label: string
      /** The keyboard frame's name: how ← → and Enter work. */
      frame: string
      prev: string
      next: string
      /** `{n}` is replaced at render time. */
      goTo: string
      /** A slide's name; `{n}` and `{count}` are replaced at render time. */
      slide: string
      /** The centre card's open control. */
      openCurrent: string
    }
    items: Record<CertificationId, Certification>
  }
  reachOut: {
    label: string
    ticker: string
    heading: string
    intro: string
    polaroids: {
      alts: Record<PolaroidId, string>
      region: string
      previous: string
      next: string
      pause: string
      play: string
      /** `{current}` and `{total}` are replaced at render time. */
      status: string
    }
    email: { label: string; copy: string; copied: string }
    whatsapp: { label: string; prefill: string }
    location: { label: string; value: string }
    availability: string
    /** `cv` labels the Download CV pill, shown only while `site.cvUrl` is set (PRD F-09). */
    ctas: { email: string; cv: string; whatsapp: string }
    socialsLabel: string
    backToTop: string
  }
  lightbox: {
    label: string
    close: string
    previous: string
    next: string
    /** `{current}` and `{total}` are replaced at render time. */
    counter: string
  }
  footer: {
    /** `{year}` is replaced at render time. */
    copyright: string
    builtWith: string
    languageNote: string
  }
  /** 404 page (PRD F-15). `title` is the document title; `label` follows the `//` marker. */
  notFound: {
    label: string
    title: string
    heading: string
    body: string
    cta: string
  }
}
