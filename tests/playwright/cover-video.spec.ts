// TC-137: the "This portfolio" card's cover video (docs/DECISIONS.md, 2026-11-28 cover video: promo).
// A muted loop inside the cover button: it loads nothing until it plays, plays only on screen,
// has a Pause / Play button (WCAG 2.2.2), stays on its still (a lazy image under it) under reduced motion, and under
// Save-Data waits on its still with the button offering Play (DECISIONS 2026-11-28). The cover
// still opens the gallery. A browser build without an H.264 decoder (some open-source Chromium
// builds) keeps the still, so "it plays" is asserted only where the engine says it can.
import { statSync } from 'node:fs'
import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import en from '../../content/en'
import id from '../../content/id'
import { projects } from '../../content/projects'
import { selectLang } from './helpers'

const portfolio = projects.find((project) => project.id === 'portfolio')!
const video = portfolio.video!

/** The card, found by its title in the current language. */
function card(page: Page, copy: typeof en | typeof id = en) {
  return page.locator('#work article').filter({
    has: page.getByRole('heading', { name: copy.projects.items.portfolio.title, exact: true }),
  })
}

/**
 * The fixture's default page asks for Save-Data (it keeps the 3D off), and under Save-Data the loop
 * waits for the visitor (TC-137, data saver). Tests of the playing loop drop that request with the
 * fixture's `three` option and keep the static lens another way: a software renderer name, which
 * the capability gate refuses (as TC-074 does), in every engine.
 */
const WITHOUT_SAVE_DATA = {
  three: true,
  webglRenderer:
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
}

/** Whether this engine decodes the H.264 files; recorded on the test so a run shows which branch ran. */
async function h264(page: Page): Promise<boolean> {
  const playable = await page.evaluate(
    () => document.createElement('video').canPlayType('video/mp4; codecs="avc1.640028"') !== '',
  )
  const branch = playable ? 'playable' : 'poster-only'
  test.info().annotations.push({ type: 'h264', description: branch })
  console.log(`h264 (${test.info().project.name}): ${branch}`)
  return playable
}

/** Playing: not paused and the clock has moved. */
function playing(element: Locator): Promise<boolean> {
  return element.evaluate((node: HTMLVideoElement) => !node.paused && node.currentTime > 0)
}

/**
 * Nothing fetched, in a way every engine reports: no <source> yet, so no URL chosen and no data.
 * Request events alone are not enough: Playwright's WebKit does its media networking outside them
 * (and on Windows loads a `preload="none"` file at page load, which is why the sources come late).
 */
async function expectUntouched(element: Locator) {
  expect(
    await element.evaluate((node: HTMLVideoElement) => ({
      sources: node.querySelectorAll('source').length,
      currentSrc: node.currentSrc,
      readyState: node.readyState,
    })),
  ).toEqual({ sources: 0, currentSrc: '', readyState: 0 })
}

function videoRequests(page: Page): string[] {
  const urls: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).pathname.startsWith('/videos/')) urls.push(request.url())
  })
  return urls
}

/** Requests for the still, direct or through `/_next/image` (an image: every engine reports it). */
function stillRequests(page: Page): string[] {
  const urls: string[] = []
  page.on('request', (request) => {
    if (decodeURIComponent(request.url()).includes(video.poster)) urls.push(request.url())
  })
  return urls
}

/** The still is what shows: the image has loaded and the video over it is still invisible. */
async function expectStillShowing(page: Page) {
  const still = card(page).locator('img[data-cover-still]')
  await expect
    .poll(() => still.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0))
    .toBe(true)
  const element = card(page).locator('video')
  await expect(element).not.toHaveAttribute('data-shown')
  expect(await element.evaluate((node) => getComputedStyle(node).opacity)).toBe('0')
}

test('the files exist, are served as video and stay within their budget', async ({ request }) => {
  // Budgets: the desktop file under 3.5 MB, the small one under 2 MB, the poster under 80 KB.
  const budgets = [
    [video.src, 'video/mp4', 3.5e6],
    [video.srcSmall, 'video/mp4', 2e6],
    [video.poster, 'image/webp', 80e3],
  ] as const
  for (const [path, type, budget] of budgets) {
    expect(statSync(`public${path}`).size).toBeLessThan(budget)
    const response = await request.get(path)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toBe(type)
  }
})

test.describe('without Save-Data', () => {
  test.use(WITHOUT_SAVE_DATA)

  test(
    'the cover is a muted, silent loop that loads nothing before the card is on screen',
    { tag: '@ci-quarantine-webkit' },
    async ({ page }) => {
      const requested = videoRequests(page)
      const stills = stillRequests(page)
      await page.goto('/')
      const cover = card(page).getByRole('button', {
        name: en.projects.openScreenshots.replace('{title}', en.projects.items.portfolio.title),
      })
      const element = cover.locator('video')
      // No `poster` attribute (browsers fetch one at page load): the still is a lazy, decorative image.
      await expect(element).not.toHaveAttribute('poster')
      const still = cover.locator('img[data-cover-still]')
      await expect(still).toHaveAttribute('alt', '')
      await expect(still).toHaveAttribute('loading', 'lazy')
      expect(decodeURIComponent((await still.getAttribute('src')) ?? '')).toContain(video.poster)
      await expect(element).toHaveAttribute('preload', 'none')
      await expect(element).toHaveAttribute('aria-hidden', 'true')
      expect(
        await element.evaluate((node: HTMLVideoElement) => ({
          muted: node.muted,
          loop: node.loop,
          // The attribute iOS reads; Firefox has no `playsInline` property.
          inline: node.hasAttribute('playsinline'),
          controls: node.controls,
        })),
      ).toEqual({ muted: true, loop: true, inline: true, controls: false })
      // At the top of the page the card is far below the fold: no video byte has been asked for.
      await page.waitForTimeout(500)
      await expectUntouched(element)
      expect(requested).toEqual([])
      // Nor the still: it loads near the card, not with the page.
      expect(stills).toEqual([])
      // Invisible until it plays, so no engine shows an empty or black box over the still.
      expect(await element.evaluate((node) => getComputedStyle(node).opacity)).toBe('0')

      await cover.scrollIntoViewIfNeeded()
      // On screen the sources appear, 1600 for windows from 1024 px, then 960.
      await expect(element.locator('source')).toHaveCount(2)
      expect(
        await element.locator('source').evaluateAll((nodes) =>
          nodes.map((node) => ({
            src: node.getAttribute('src'),
            media: node.getAttribute('media'),
            type: node.getAttribute('type'),
          })),
        ),
      ).toEqual([
        { src: video.src, media: '(min-width: 1024px)', type: 'video/mp4' },
        { src: video.srcSmall, media: null, type: 'video/mp4' },
      ])
      await expect.poll(() => stills.length).toBeGreaterThan(0)
      if (await h264(page)) {
        await expect.poll(() => playing(element)).toBe(true)
        // Shown from its first `playing` event.
        await expect(element).toHaveAttribute('data-shown', 'true')
        await expect
          .poll(() => element.evaluate((node) => getComputedStyle(node).opacity))
          .toBe('1')
        // The file for this width is the one playing (every engine reports it; not all report requests).
        const wide = (page.viewportSize()?.width ?? 0) >= 1024
        expect(
          new URL(await element.evaluate((node: HTMLVideoElement) => node.currentSrc)).pathname,
        ).toBe(wide ? video.src : video.srcSmall)
      }
    },
  )

  test(
    'Pause / Play stops and restarts the loop, in both languages',
    { tag: '@ci-quarantine-webkit' },
    async ({ page }) => {
      await page.goto('/')
      const decodes = await h264(page)
      for (const copy of [en, id]) {
        if (copy === id) await selectLang(page, 'ID')
        const element = card(page, copy).locator('video')
        const pause = card(page, copy).getByRole('button', {
          name: copy.projects.videoPause,
          exact: true,
        })
        await pause.scrollIntoViewIfNeeded()
        await expect(pause).toHaveAttribute('aria-pressed', 'false')
        if (decodes) await expect.poll(() => playing(element)).toBe(true)
        await pause.click()
        const play = card(page, copy).getByRole('button', {
          name: copy.projects.videoPlay,
          exact: true,
        })
        await expect(play).toHaveAttribute('aria-pressed', 'true')
        await expect(element).toHaveAttribute('data-paused', 'true')
        expect(await element.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true)
        if (decodes) {
          // Stopped means the clock stands still, not only the flag.
          const before = await element.evaluate((node: HTMLVideoElement) => node.currentTime)
          await page.waitForTimeout(400)
          expect(await element.evaluate((node: HTMLVideoElement) => node.currentTime)).toBe(before)
        }
        await play.click()
        await expect(pause).toHaveAttribute('aria-pressed', 'false')
        await expect(element).not.toHaveAttribute('data-paused')
        if (decodes) {
          const resumed = await element.evaluate((node: HTMLVideoElement) => node.currentTime)
          await expect
            .poll(() => element.evaluate((node: HTMLVideoElement) => node.currentTime))
            .toBeGreaterThan(resumed)
        }
      }
    },
  )

  test('a refused autoplay leaves the still and the button offering Play', async ({ page }) => {
    // What an autoplay policy (iOS Low Power Mode, Firefox's "Block audio and video") does.
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () =>
        Promise.reject(new DOMException('autoplay refused', 'NotAllowedError'))
    })
    await page.goto('/')
    const element = card(page).locator('video')
    await element.scrollIntoViewIfNeeded()
    await expect(
      card(page).getByRole('button', { name: en.projects.videoPlay, exact: true }),
    ).toHaveAttribute('aria-pressed', 'true')
    await expect(element).toHaveAttribute('data-paused', 'true')
    await expectStillShowing(page)
  })
})

test('under Save-Data the loop waits on its still until the visitor presses Play', async ({
  page,
}) => {
  // The fixture's default page asks for Save-Data (Chromium's NetworkInformation, or a stand-in
  // `navigator.connection` where the engine has none).
  const requested = videoRequests(page)
  await page.goto('/')
  const element = card(page).locator('video')
  await element.scrollIntoViewIfNeeded()
  const play = card(page).getByRole('button', { name: en.projects.videoPlay, exact: true })
  await expect(play).toHaveAttribute('aria-pressed', 'true')
  await expect(element).toHaveAttribute('data-paused', 'true')
  await page.waitForTimeout(800)
  expect(await element.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true)
  await expectUntouched(element)
  await expectStillShowing(page)
  expect(requested).toEqual([])

  await play.click()
  const pause = card(page).getByRole('button', { name: en.projects.videoPause, exact: true })
  await expect(pause).toHaveAttribute('aria-pressed', 'false')
  await expect(element).not.toHaveAttribute('data-paused')
  if (await h264(page)) {
    await expect.poll(() => playing(element)).toBe(true)
    await expect(element).toHaveAttribute('data-shown', 'true')
    expect(await element.evaluate((node: HTMLVideoElement) => node.currentSrc)).not.toBe('')
  }
})

test('the cover still opens the gallery of three boards', async ({ page }) => {
  await page.goto('/')
  const cover = card(page).getByRole('button', {
    name: en.projects.openScreenshots.replace('{title}', en.projects.items.portfolio.title),
  })
  await cover.scrollIntoViewIfNeeded()
  await cover.click()
  const dialog = page.getByRole('dialog', { name: en.lightbox.label })
  await expect(dialog).toContainText(
    en.lightbox.counter.replace('{current}', '1').replace('{total}', '3'),
  )
  await expect(dialog.getByRole('img')).toHaveAttribute('alt', portfolio.images[0].alt.en)
  await page.keyboard.press('Escape')
  await expect(cover).toBeFocused()
})

test.describe('under reduced motion', () => {
  // Without Save-Data, so only reduced motion can keep it still (Save-Data alone would pause it).
  test.use({ ...WITHOUT_SAVE_DATA, reducedMotion: 'reduce' })

  test('the still stands in, with no Pause button and no download', async ({ page }) => {
    const requested = videoRequests(page)
    await page.goto('/')
    const element = card(page).locator('video')
    await element.scrollIntoViewIfNeeded()
    await page.waitForTimeout(800)
    expect(await element.evaluate((node: HTMLVideoElement) => node.paused)).toBe(true)
    await expectUntouched(element)
    await expectStillShowing(page)
    // No toggle under either name.
    await expect(card(page).locator('button[aria-pressed]')).toHaveCount(0)
    expect(requested).toEqual([])
  })
})
