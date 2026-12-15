import type { NextConfig } from 'next'
import { securityHeaders } from './lib/security-headers'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // CSP and the other security headers on every path (PRD §8, M5); see lib/security-headers.ts.
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders() }]
  },
  // v1.2: the site lives at anandakenny.my.id (PRD §12.8). The old production address redirects
  // there, path and query kept, so links in earlier CVs still land on the domain. Only that exact
  // host (Next anchors the pattern): preview and deployment hosts (`*-git-*`, `*-<hash>-*`) stay.
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'portofolio-landing-page-kenny\\.vercel\\.app' }],
        destination: 'https://anandakenny.my.id/:path*',
        permanent: true,
      },
    ]
  },
  // Build time for the sitemap's `lastmod` (app/sitemap.ts), inlined at build.
  env: { BUILD_TIME: new Date().toISOString() },
  // AGENTS.md is a pointer to CLAUDE.md; stop `next dev` from re-adding its managed block.
  agentRules: false,
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
