// v1.2 domain (PRD §12.8): TC-140. The old Vercel production address redirects permanently to
// anandakenny.my.id, path and query kept (next.config.ts `redirects()`); every other host is
// served as before. Requests go to the local production server with the `Host` header set, as a
// request to that address reaches the deployment; nothing leaves localhost.
import { expect, test } from './fixtures'
import { site } from '../../content/site'

const OLD_HOST = 'portofolio-landing-page-kenny.vercel.app'
const DOMAIN = 'https://anandakenny.my.id'

// TC-140
test('the old vercel.app address redirects to the domain; other hosts are served', async ({
  request,
}) => {
  expect(site.url).toBe(DOMAIN)

  for (const path of ['/', site.cvUrl!, '/?lang=id']) {
    const response = await request.get(path, { headers: { host: OLD_HOST }, maxRedirects: 0 })
    expect(response.status(), path).toBe(308)
    // Next writes the root without its trailing slash; compare normalised URLs.
    const location = new URL(response.headers()['location'])
    expect(location.href, path).toBe(new URL(path, DOMAIN).href)
  }

  // Controls: the default host, and a preview-style host of the same project, are served.
  const previewHost = 'portofolio-landing-page-kenny-git-v12-malaukendui-a11y.vercel.app'
  const controls: Record<string, string>[] = [{}, { host: previewHost }]
  for (const headers of controls) {
    for (const path of ['/', site.cvUrl!]) {
      const response = await request.get(path, { headers, maxRedirects: 0 })
      expect(response.status(), `${path} ${JSON.stringify(headers)}`).toBe(200)
    }
  }
})
