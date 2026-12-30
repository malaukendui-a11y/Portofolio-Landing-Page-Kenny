/**
 * Project inventory — PRD §6.2. Language-neutral data only; titles,
 * descriptions and roles live in content/en.ts and content/id.ts under
 * `projects.items`, keyed by ProjectId so a missing translation is a type error.
 *
 * CTA rules (PRD §6.1, CLAUDE.md rule 2) are implemented once in `ctasFor`.
 */

export type ProjectId =
  | 'pintukos'
  | 'portfolio'
  | 'trading-compass'
  | 'malau-website'
  | 'kos-kontrakan-landing'
  | 'crypto-research'

/** `paused` (v1.2): work stopped for now; previews like `in-development`, GitHub per rule 2. */
export type ProjectStatus =
  'live' | 'in-qa' | 'in-development' | 'in-design' | 'planned' | 'paused' | 'completed'

export interface ProjectImage {
  /** Path under /public, e.g. /images/projects/pintukos-01-overview.webp */
  src: string
  width: number
  height: number
  alt: { en: string; id: string }
}

/**
 * A short muted loop shown in place of the cover image (DECISIONS 2026-11-28, cover video: promo). The
 * images stay the lightbox gallery. Files under /public; the poster is a still from the loop (the
 * laptop and phone on the live hero), so the card shows the site before the loop starts.
 */
export interface ProjectVideo {
  /** H.264, no audio, 1600 × 900, for windows from 1024 px. */
  src: string
  /** The same loop at 960 × 540, for narrower windows. */
  srcSmall: string
  /** A still from the loop (WebP), a lazy `next/image` under the video: before playback and whenever it does not play. */
  poster: string
  width: number
  height: number
}

export interface Project {
  id: ProjectId
  kind: 'product' | 'research'
  status: ProjectStatus
  year: string
  liveUrl: string | null
  /**
   * 'private': the app at `liveUrl` needs an invite (a login), so its CTA says so and the preview
   * stays beside it (PRD §6.1 "Live (invite only)", M4b batch 2). Unset: the app is public.
   * Only read for a `live` project with a `liveUrl`.
   */
  access?: 'private'
  repoUrl: string | null
  /**
   * True only for a repo verified public and ready to show (PRD §11). A public repo can stay
   * false on purpose (Trading Compass: README still the template), which hides the GitHub CTA.
   */
  repoPublic: boolean
  /** Thesis / plan PDF under /public, when available. */
  pdfUrl: string | null
  /** 3–6 tags. Empty until the owner provides the stack (PRD §12.2). */
  stack: readonly string[]
  /**
   * 2–4 screenshots, or design renders that say so in their alt text (shown as the lightbox
   * caption). The first is the card's cover. Empty until the owner provides them (PRD §12.1).
   */
  images: readonly ProjectImage[]
  /** Optional cover loop; only shown when the project also has images (they stay the gallery). */
  video?: ProjectVideo
}

export const projects: readonly Project[] = [
  {
    id: 'pintukos',
    kind: 'product',
    // Live as a private family deployment behind a login; the app is linked with an invite-only
    // label (PRD §6.1 "Live (invite only)", owner decision in M4b batch 2).
    status: 'live',
    year: '2026',
    liveUrl: 'https://app.pintukos.my.id/',
    access: 'private',
    repoUrl: 'https://github.com/malaukendui-a11y/Pengelola-Keuangan-Kos-Kontrakan-Kenny',
    // Owner decision: private while in beta.
    repoPublic: false,
    pdfUrl: null,
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Vitest', 'Playwright'],
    // UI design renders with sample data, not production screenshots; each alt says so.
    images: [
      {
        src: '/images/projects/pintukos-01-overview.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'PintuKos overview: three phone screens of the boarding-house finance app — home with monthly profit, billing list, payment entry — design render, sample data',
          id: 'Ikhtisar PintuKos: tiga layar HP aplikasi keuangan kos — beranda dengan laba bulanan, daftar tagihan, catat pembayaran — render desain, data contoh',
        },
      },
      {
        src: '/images/projects/pintukos-02-payment-flow.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'Main flow: record rent in two steps — home, enter the payment, review before saving, the billing list updates — design render, sample data',
          id: 'Alur utama: catat uang sewa dalam dua langkah — beranda, isi pembayaran, periksa sebelum simpan, daftar tagihan ikut terbarui — render desain, data contoh',
        },
      },
      {
        src: '/images/projects/pintukos-03-owner-tools.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'Owner tools: properties and units, add a property with units in bulk, fill a unit, download the monthly PDF report — design render, sample data',
          id: 'Untuk pemilik: properti dan unit, tambah properti dengan unit massal, isi hunian, unduh laporan PDF bulanan — render desain, data contoh',
        },
      },
      {
        src: '/images/projects/pintukos-04-design-system.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'Design system: orange-and-white palette, DM Sans type, 44 px thumb-friendly controls, WCAG 2.2 AA contrast — design render, sample data',
          id: 'Sistem desain: palet oranye-putih, huruf DM Sans, kontrol 44 px ramah jari, kontras WCAG 2.2 AA — render desain, data contoh',
        },
      },
    ],
  },
  {
    // This site (v1.1 content). Live with no other URL to link (visitors are on it), so its boards
    // are the preview; the first linked repository: public, with a real README since M5.
    id: 'portfolio',
    kind: 'product',
    status: 'live',
    year: '2026',
    liveUrl: null,
    repoUrl: 'https://github.com/malaukendui-a11y/Portofolio-Landing-Page-Kenny',
    repoPublic: true,
    pdfUrl: null,
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP', 'React Three Fiber', 'Playwright'],
    // Captured from this site by scripts/export-portfolio-shots.mjs (docs/DECISIONS.md).
    images: [
      {
        src: '/images/projects/portfolio-01-hero.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'This portfolio on a laptop: the hero with the name ticker under the glass lens',
          id: 'Portofolio ini di laptop: hero dengan ticker nama di bawah lensa kaca',
        },
      },
      {
        src: '/images/projects/portfolio-02-certifications.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'The certifications coverflow with six certificates',
          id: 'Coverflow sertifikasi dengan enam sertifikat',
        },
      },
      {
        src: '/images/projects/portfolio-03-phone.webp',
        width: 1600,
        height: 900,
        alt: {
          en: 'This portfolio on a phone: the hero and the projects section',
          id: 'Portofolio ini di HP: hero dan bagian proyek',
        },
      },
    ],
    // A 30 s promo of this site on laptop, tablet and phone mockups, made from footage of its
    // production build (docs/DECISIONS.md, 2026-11-28 cover video: promo).
    video: {
      src: '/videos/portfolio-promo-1600.mp4',
      srcSmall: '/videos/portfolio-promo-960.mp4',
      poster: '/images/projects/portfolio-promo-poster.webp',
      width: 1600,
      height: 900,
    },
  },
  {
    id: 'trading-compass',
    kind: 'product',
    // Paused until 2027 and no longer on the owner's CV (v1.2); it was "In QA".
    status: 'paused',
    year: '2026',
    liveUrl: null,
    repoUrl: 'https://github.com/malaukendui-a11y/Trading-Journal-X1',
    // Owner decision: no GitHub CTA while the project is paused and its README is still the
    // template (PRD §11), although the repo itself is public.
    repoPublic: false,
    pdfUrl: null,
    stack: ['React', 'Vite', 'Supabase'],
    images: [],
  },
  {
    id: 'malau-website',
    kind: 'product',
    status: 'in-design',
    year: '2026',
    liveUrl: null,
    repoUrl: 'https://github.com/malaukendui-a11y/malau-website',
    repoPublic: false,
    pdfUrl: null,
    stack: [],
    images: [],
  },
  {
    id: 'kos-kontrakan-landing',
    kind: 'product',
    status: 'in-development',
    year: '2026',
    liveUrl: null,
    repoUrl: null,
    repoPublic: false,
    pdfUrl: null,
    stack: ['Vite', 'React', 'TypeScript', 'Tailwind CSS'],
    images: [],
  },
  {
    id: 'crypto-research',
    kind: 'research',
    status: 'completed',
    // A scientific paper (Penulisan Ilmiah), defended 21 Aug 2024 (v1.1 content, from the PDF's
    // title page); not the bachelor thesis the card said before.
    year: '2024',
    liveUrl: null,
    repoUrl: null,
    repoPublic: false,
    pdfUrl: '/papers/big-data-altcoin-analysis-2024-public.pdf',
    stack: ['Big data', 'Time-series analysis', 'Cryptocurrency markets'],
    images: [],
  },
]

export type CtaKind =
  | 'liveDemo'
  | 'liveDemoPrivate'
  | 'github'
  | 'preview'
  | 'previewDesigns'
  | 'readPlan'
  | 'readPaper'

export interface ProjectCta {
  kind: CtaKind
  /** External href for links; undefined for in-page actions (lightbox). */
  href?: string
  primary: boolean
}

/**
 * Derives the CTA row for a card. Never hard-code buttons in components.
 * A `live` project with a `liveUrl` links it: "Live demo" when the app is public; the invite-only
 * label when `access` is 'private' (PRD §6.1 "Live (invite only)"), followed by its preview,
 * since most visitors cannot log in. A `live` project without a `liveUrl` (PRD §6.1 "Live (no
 * public URL)") previews its images in the lightbox instead, like `in-qa`.
 */
export function ctasFor(project: Project): ProjectCta[] {
  const ctas: ProjectCta[] = []
  const hasImages = project.images.length > 0

  switch (project.status) {
    case 'live':
      if (project.liveUrl && project.access === 'private') {
        ctas.push({ kind: 'liveDemoPrivate', href: project.liveUrl, primary: true })
        if (hasImages) ctas.push({ kind: 'preview', primary: false })
      } else if (project.liveUrl) {
        ctas.push({ kind: 'liveDemo', href: project.liveUrl, primary: true })
      } else if (hasImages) {
        ctas.push({ kind: 'preview', primary: true })
      }
      break
    case 'in-qa':
    case 'in-development':
    case 'paused':
      if (hasImages) ctas.push({ kind: 'preview', primary: true })
      break
    case 'in-design':
      if (hasImages) ctas.push({ kind: 'previewDesigns', primary: true })
      break
    case 'planned':
      if (project.pdfUrl) ctas.push({ kind: 'readPlan', href: project.pdfUrl, primary: true })
      break
    case 'completed':
      if (project.pdfUrl) ctas.push({ kind: 'readPaper', href: project.pdfUrl, primary: true })
      break
  }

  const githubAllowed = project.status !== 'in-design' && project.status !== 'planned'
  if (githubAllowed && project.repoUrl && project.repoPublic) {
    ctas.push({ kind: 'github', href: project.repoUrl, primary: ctas.length === 0 })
  }

  return ctas
}
