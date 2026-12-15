// F1: the Reach Out polaroid line (DESIGN §4.9). TC-032 to TC-048, TC-050, TC-051 in
// docs/QA-PLAN.md.
//
// Prints sway every frame, so Playwright's stability check never passes on them: cards are
// clicked and dragged with page.mouse at coordinates. `step()` moves from the current active
// index (as in the ported original), so every button press waits for the counter.
import type { Locator, Page } from '@playwright/test'
import { expect, test } from './fixtures'
import en from '../../content/en'
import id from '../../content/id'
import {
  batchIntersectionChanges,
  belowMd,
  hasNoHorizontalOverflow,
  scrollOutAndBack,
  selectLang,
  wide,
} from './helpers'

const labels = en.reachOut.polaroids

const root = (page: Page) => page.locator('.pl-root')
const count = (page: Page) => page.locator('.pl-count')
const next = (page: Page) => page.getByRole('button', { name: labels.next })
const previous = (page: Page) => page.getByRole('button', { name: labels.previous })
const pause = (page: Page) => page.getByRole('button', { name: labels.pause })
const play = (page: Page) => page.getByRole('button', { name: labels.play })
const activeIndex = (page: Page) => page.locator('.pl-card[data-on="1"]').getAttribute('data-i')

/** Loads `/` and brings the carousel on screen; a visible card proves the first frame ran. */
async function gotoCarousel(page: Page): Promise<void> {
  await page.goto('/')
  await root(page).scrollIntoViewIfNeeded()
  await expect(page.locator('.pl-card[data-on="1"]')).toBeVisible()
}

/** A point on the card, clamped inside the carousel (a side card is partly clipped at 390). */
async function pointOn(page: Page, card: Locator): Promise<{ x: number; y: number }> {
  const box = (await card.boundingBox())!
  const area = (await root(page).boundingBox())!
  return {
    x: Math.min(area.x + area.width - 4, Math.max(area.x + 4, box.x + box.width / 2)),
    y: box.y + box.height / 2,
  }
}

/** Frames per second the page paints at, over half a second. */
function frameRate(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let frames = 0
        const start = performance.now()
        const tick = (now: number) => {
          frames += 1
          if (now - start < 500) requestAnimationFrame(tick)
          else resolve((frames * 1000) / (now - start))
        }
        requestAnimationFrame(tick)
      }),
  )
}

/** Waits out what is left of `ms` since `start`. */
async function waitUntil(page: Page, start: number, ms: number): Promise<void> {
  const left = start + ms - Date.now()
  if (left > 0) await page.waitForTimeout(left)
}

test.describe('polaroid line', () => {
  test('renders six prints with the third one active', async ({ page }) => {
    await gotoCarousel(page)
    await expect(page.locator('.pl-card')).toHaveCount(6)
    await expect(page.locator('.pl-card[data-on="1"]')).toHaveCount(1)
    expect(await activeIndex(page)).toBe('2')
    await expect(count(page)).toHaveText('03 / 06')
    await expect(page.locator('.pl-card[data-on="0"][aria-hidden="true"]')).toHaveCount(5)
    await expect(page.locator('.pl-string')).toHaveAttribute('aria-hidden', 'true')
    await expect(root(page)).toHaveAttribute('aria-roledescription', 'carousel')
    await expect(root(page)).toHaveAttribute('role', 'region')
    await expect(root(page)).toHaveAttribute('aria-label', labels.region)
  })

  test('the arrow buttons step, clamp at both ends and are 44 px targets', async ({
    page,
    browserName,
  }) => {
    test.slow(
      browserName === 'webkit',
      'Windows WebKit: each click waits 1–1.4 s for the stability check, so 28–31 s against the 30 s default',
    )
    await gotoCarousel(page)
    for (const button of [pause(page), next(page), previous(page)]) {
      const box = (await button.boundingBox())!
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBeGreaterThanOrEqual(44)
    }
    for (const text of ['04 / 06', '05 / 06', '06 / 06']) {
      await next(page).click()
      await expect(count(page)).toHaveText(text)
    }
    await previous(page).click()
    await expect(count(page)).toHaveText('05 / 06')
    await next(page).click()
    await expect(count(page)).toHaveText('06 / 06')
    await next(page).click()
    await page.waitForTimeout(400)
    await expect(count(page)).toHaveText('06 / 06')
    for (const text of ['05 / 06', '04 / 06', '03 / 06', '02 / 06', '01 / 06']) {
      await previous(page).click()
      await expect(count(page)).toHaveText(text)
    }
    await previous(page).click()
    await page.waitForTimeout(400)
    await expect(count(page)).toHaveText('01 / 06')
  })

  test('clicking a side card centres it', async ({ page }) => {
    await gotoCarousel(page)
    const { x, y } = await pointOn(page, page.locator('.pl-card[data-i="3"]'))
    await page.mouse.click(x, y)
    await expect(count(page)).toHaveText('04 / 06')
    await expect(page.locator('.pl-card[data-i="3"]')).toHaveAttribute('data-on', '1')
  })

  test('ArrowRight on the focused root steps once and does not scroll', async ({ page }) => {
    await gotoCarousel(page)
    // Tab from the last contact control: the DOM order is contact, carousel, socials.
    await page.locator('#contact').getByRole('link', { name: en.reachOut.ctas.whatsapp }).focus()
    await page.keyboard.press('Tab')
    await expect(root(page)).toBeFocused()
    const before = await page.evaluate(() => window.scrollY)
    await page.keyboard.press('ArrowRight')
    await expect(count(page)).toHaveText('04 / 06')
    await page.waitForTimeout(500)
    await expect(count(page)).toHaveText('04 / 06')
    expect(await page.evaluate(() => window.scrollY)).toBe(before)
  })

  test('a 240 px mouse drag changes the active card and settles', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const y = area.y + area.height * 0.4
    const startX = area.x + area.width - 30
    await page.mouse.move(startX, y)
    await page.mouse.down()
    await page.mouse.move(startX - 240, y, { steps: 12 })
    await expect(root(page)).toHaveAttribute('data-drag', '1')
    await page.mouse.up()
    await expect(root(page)).toHaveAttribute('data-drag', '0')

    // 2.5 s, not 1.5 s: the loop clamps dt, so under load the spring runs slower than wall-clock
    // time (docs/DECISIONS.md). The poll's timeout is the bound.
    await expect
      .poll(
        async () => {
          const first = await activeIndex(page)
          await page.waitForTimeout(300)
          const second = await activeIndex(page)
          await page.waitForTimeout(300)
          const third = await activeIndex(page)
          return first === second && second === third && first !== '2'
        },
        { timeout: 2_500, intervals: [0] },
      )
      .toBe(true)
  })

  test('without reduced motion the prints sway', async ({ page }) => {
    await gotoCarousel(page)
    await expect
      .poll(() =>
        page
          .locator('.pl-card[data-on="1"]')
          .evaluate((card) => (card as HTMLElement).style.transform),
      )
      .not.toMatch(/rotate\(0(\.0+)?rad\)/)
  })

  test('autoplay advances by exactly one within 6 s', async ({ page }) => {
    await gotoCarousel(page)
    const start = Date.now()
    await expect(count(page)).toHaveText('03 / 06')
    // The frame loop clamps each step to 33 ms, so below 30 fps the line, and the counter that
    // follows it, runs slower than the clock (docs/DECISIONS.md, TC-036). The premise is measured,
    // not assumed: CI's Linux WebKit painted this page at about 4 fps (software, DPR 2), where
    // the step lands after the window.
    const fps = await frameRate(page)
    test.info().annotations.push({ type: 'fps', description: fps.toFixed(0) })
    test.skip(
      fps < 30,
      `the page paints at ${fps.toFixed(0)} fps; the 6 s window assumes 30 or more`,
    )
    await expect(count(page)).toHaveText('04 / 06', { timeout: start + 6_000 - Date.now() })
    await waitUntil(page, start, 6_000)
    await expect(count(page)).toHaveText('04 / 06')
  })

  test('autoplay waits while the mouse rests on the carousel', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2)
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('autoplay waits for keyboard focus, and the status goes live', async ({ page }) => {
    await gotoCarousel(page)
    const status = root(page).locator('[aria-live]')
    await expect(status).toHaveAttribute('aria-live', 'off')
    await page.locator('#contact').getByRole('link', { name: en.reachOut.ctas.whatsapp }).focus()
    await page.keyboard.press('Tab')
    await expect(root(page)).toBeFocused()
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await expect(status).toHaveText('Photo 3 of 6')
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('pause stops autoplay until play is pressed', async ({ page }) => {
    await gotoCarousel(page)
    const status = root(page).locator('[aria-live]')
    await pause(page).click()
    await page.mouse.move(0, 0) // off the root, so hover is not what holds it
    await expect(play(page)).toBeVisible()
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('03 / 06')

    await play(page).click()
    // A real mouse sends a stream of moves. After the click swapped the icon under the pointer,
    // Playwright's WebKit fires the leave only on a later move event, so step the move away.
    await page.mouse.move(1, 1, { steps: 5 })
    await expect(pause(page)).toBeVisible()
    await expect(status).toHaveAttribute('aria-live', 'off')
    await expect(count(page)).toHaveText('04 / 06', { timeout: 7_000 })
  })

  test('the arrows still move the line while paused, and it stays paused', async ({ page }) => {
    await gotoCarousel(page)
    await pause(page).click()
    await next(page).click()
    await expect(count(page)).toHaveText('04 / 06')
    await page.mouse.move(0, 0)
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('04 / 06')
    await expect(play(page)).toBeVisible()
  })

  test('the pause button works from the keyboard and sits before the arrows', async ({ page }) => {
    await gotoCarousel(page)
    await root(page).focus()
    await page.keyboard.press('Tab')
    await expect(pause(page)).toBeFocused()

    await page.keyboard.press('Enter')
    await expect(play(page)).toBeFocused()
    await page.keyboard.press('Space')
    await expect(pause(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(play(page)).toBeFocused()

    await page.keyboard.press('Tab')
    await expect(previous(page)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(next(page)).toBeFocused()

    // Focus leaves the carousel: only the pause itself is left to hold autoplay.
    await page.evaluate(() => (document.activeElement as HTMLElement).blur())
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('autoplay does not run while the carousel is off-screen', async ({ page }) => {
    await page.goto('/')
    await page.waitForTimeout(6_000)
    await root(page).scrollIntoViewIfNeeded()
    await expect(page.locator('.pl-card[data-on="1"]')).toBeVisible()
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('a vertical swipe on a side card (pointercancel) does not jump', async ({ page }) => {
    await gotoCarousel(page)
    await page.locator('.pl-card[data-i="3"]').evaluate((card) => {
      const init = {
        bubbles: true,
        composed: true,
        pointerId: 7,
        pointerType: 'touch',
        isPrimary: true,
        button: 0,
        buttons: 1,
      }
      card.dispatchEvent(new PointerEvent('pointerdown', init))
      card.dispatchEvent(new PointerEvent('pointercancel', init))
    })
    await page.waitForTimeout(500)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('releasing the mouse outside the carousel leaves no drag behind', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const x = area.x + area.width / 2
    await page.mouse.move(x, area.y + area.height * 0.4)
    await page.mouse.down()
    // Straight up, out of the root: under the 5 px threshold, so nothing captures the pointer.
    await page.mouse.move(x, Math.max(1, area.y - 20), { steps: 4 })
    await page.mouse.up()
    await page.mouse.move(x + 160, area.y + area.height * 0.4, { steps: 8 })
    await expect(root(page)).toHaveAttribute('data-drag', '0')
    await page.waitForTimeout(400)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('a press that leaves and never returns does not block autoplay', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const x = area.x + area.width / 2
    await page.mouse.move(x, area.y + area.height * 0.4)
    await page.mouse.down()
    await page.mouse.move(x, Math.max(1, area.y - 20), { steps: 4 })
    await page.mouse.up()
    await expect(count(page)).toHaveText('04 / 06', { timeout: 7_000 })
  })

  test('a drag whose release was lost ends on the next mouse move', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const y = area.y + area.height * 0.4
    const x = area.x + area.width / 2
    // The mouse's pointerId differs per engine (1 in Chromium and WebKit, 0 in Gecko): remember the
    // one the real press used, so the synthetic move below reads as the same pointer.
    await root(page).evaluate((element) => {
      element.addEventListener(
        'pointerdown',
        (event) =>
          element.setAttribute('data-test-pointer', String((event as PointerEvent).pointerId)),
        { once: true, capture: true },
      )
    })
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x - 40, y, { steps: 4 })
    await expect(root(page)).toHaveAttribute('data-drag', '1')
    await root(page).evaluate((element) => {
      const pointerId = Number(element.getAttribute('data-test-pointer'))
      const init = { bubbles: true, composed: true, pointerId, pointerType: 'mouse', buttons: 0 }
      element.dispatchEvent(new PointerEvent('pointermove', init))
    })
    await expect(root(page)).toHaveAttribute('data-drag', '0')
    await page.mouse.up()
  })

  test('a button press is announced even without keyboard focus', async ({ page }) => {
    await gotoCarousel(page)
    const status = root(page).locator('[aria-live]')
    await expect(status).toHaveAttribute('aria-live', 'off')
    await next(page).click()
    await page.mouse.move(0, 0)
    await expect(count(page)).toHaveText('04 / 06')
    await expect(status).toHaveAttribute('aria-live', 'polite')
    await expect(status).toHaveText('Photo 4 of 6')
    // Autoplay takes over again later, and the region goes quiet with it.
    await expect(count(page)).toHaveText('05 / 06', { timeout: 11_000 })
    await expect(status).toHaveAttribute('aria-live', 'off')
  })

  test('the arrow buttons leave room for their focus ring', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    for (const button of [pause(page), next(page), previous(page)]) {
      const box = (await button.boundingBox())!
      // DESIGN §9: a 2 px ring at a 2 px offset, and the root clips its overflow. The ring meets the
      // clip exactly, so at a fractional page offset (the Tools & stack section moved this strip in
      // v1.1) float noise of ~0.0001 px decided a strict comparison in Firefox: allow 0.01 px.
      expect(box.x + box.width + 4).toBeLessThanOrEqual(area.x + area.width + 0.01)
      expect(box.y + box.height + 4).toBeLessThanOrEqual(area.y + area.height + 0.01)
    }
  })

  test('switching language keeps the photo and swaps the copy', async ({ page }) => {
    await gotoCarousel(page)
    await next(page).click()
    await expect(count(page)).toHaveText('04 / 06')
    await selectLang(page, 'ID')
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(count(page)).toHaveText('04 / 06')
    const copy = id.reachOut.polaroids
    await expect(page.getByRole('button', { name: copy.next })).toBeVisible()
    await expect(root(page)).toHaveAttribute('aria-label', copy.region)
    await expect(page.locator('.pl-card[data-on="1"] img')).toHaveAttribute(
      'alt',
      copy.alts['nusa-penida'],
    )
    await expect(root(page).locator('[aria-live]')).toHaveText('Foto 4 dari 6')
    await page.getByRole('button', { name: copy.pause }).click()
    await expect(page.getByRole('button', { name: copy.play })).toBeVisible()
  })

  test('a resize keeps the current photo centred', async ({ page, viewport }) => {
    test.skip(!wide(viewport), 'one resize path is enough: from a wide window down to 390')
    await gotoCarousel(page)
    await next(page).click()
    await expect(count(page)).toHaveText('04 / 06')
    await page.setViewportSize({ width: 390, height: 844 })
    await root(page).scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    await expect(count(page)).toHaveText('04 / 06')
    await expect
      .poll(async () => {
        const card = (await page.locator('.pl-card[data-on="1"]').boundingBox())!
        const area = (await root(page).boundingBox())!
        return Math.abs(card.x + card.width / 2 - (area.x + area.width / 2))
      })
      .toBeLessThanOrEqual(8)
    const width = await page
      .locator('.pl-card[data-on="1"]')
      .evaluate((card) => (card as HTMLElement).offsetWidth)
    expect(width).toBe(150)
  })

  test('sits between the ticker and the contact block on mobile', async ({ page, viewport }) => {
    test.skip(!belowMd(viewport), 'the order only changes below md')
    await gotoCarousel(page)
    const carousel = (await root(page).boundingBox())!
    const ticker = (await page.locator('#contact [data-marquee]').boundingBox())!
    const heading = (await page.locator('#contact-heading').boundingBox())!
    expect(carousel.y).toBeGreaterThanOrEqual(ticker.y + ticker.height)
    expect(carousel.y + carousel.height).toBeLessThanOrEqual(heading.y)
    expect(await hasNoHorizontalOverflow(page)).toBe(true)
  })

  // A blob: URL (a worker, for instance) carries the page's own origin, so origins are compared,
  // not host names. A request the CSP blocks is never sent; the fixture's CSP guard covers that.
  test('sends no request to another host while scrolling to #contact', async ({ page }) => {
    const requested: string[] = []
    page.on('request', (request) => requested.push(request.url()))
    await gotoCarousel(page)
    await page.locator('#contact').scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        page
          .locator('.pl-card[data-on="1"] img')
          .evaluate((img) => (img as HTMLImageElement).complete),
      )
      .toBe(true)
    const origin = new URL(page.url()).origin
    expect(requested.filter((url) => new URL(url).origin !== origin)).toEqual([])
  })
})

// Real touch input through CDP (the phone projects have hasTouch): the browser makes its own
// pan decision and fires its own pointer events, which dispatching PointerEvents cannot. CDP
// exists only in Chromium, so those tests carry @chromium; Playwright's only cross-browser touch
// input is a tap, which the tap tests use in every phone project.
test.describe('polaroid line under real touch', () => {
  test.beforeEach(async ({ hasTouch }) => {
    test.skip(!hasTouch, 'needs touch emulation')
  })

  type Point = { x: number; y: number; id: number }

  async function touch(page: Page) {
    const cdp = await page.context().newCDPSession(page)
    return (type: 'touchStart' | 'touchMove' | 'touchEnd', touchPoints: Point[]) =>
      cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  }

  test('a vertical swipe from a side card scrolls the page and does not jump @chromium', async ({
    page,
  }) => {
    await gotoCarousel(page)
    const { x, y } = await pointOn(page, page.locator('.pl-card[data-i="3"]'))
    const before = await page.evaluate(() => window.scrollY)
    const send = await touch(page)
    await send('touchStart', [{ x, y, id: 0 }])
    for (let step = 1; step <= 8; step++) {
      await send('touchMove', [{ x, y: y - step * 30, id: 0 }])
      await page.waitForTimeout(16)
    }
    await send('touchEnd', [])
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before)
    await page.waitForTimeout(500)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('tapping a side card centres it', async ({ page }) => {
    await gotoCarousel(page)
    const { x, y } = await pointOn(page, page.locator('.pl-card[data-i="3"]'))
    await page.touchscreen.tap(x, y)
    await expect(count(page)).toHaveText('04 / 06')
  })

  test('two fingers on a print do not fling the line @chromium', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const y = area.y + area.height * 0.4
    const a = area.x + 90
    const b = area.x + 240
    const send = await touch(page)
    await send('touchStart', [
      { x: a, y, id: 0 },
      { x: b, y, id: 1 },
    ])
    for (let step = 1; step <= 10; step++) {
      await send('touchMove', [
        { x: a + step, y, id: 0 },
        { x: b - step, y, id: 1 },
      ])
      await page.waitForTimeout(16)
    }
    await send('touchEnd', [])
    await page.waitForTimeout(800)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('a pinch on the carousel zooms the page and leaves the line alone @chromium', async ({
    page,
  }) => {
    await gotoCarousel(page)
    await expect(root(page)).toHaveCSS('touch-action', 'pan-y pinch-zoom')
    const area = (await root(page).boundingBox())!
    const y = area.y + area.height * 0.4
    const middle = area.x + area.width / 2
    const send = await touch(page)
    await send('touchStart', [
      { x: middle - 30, y, id: 0 },
      { x: middle + 30, y, id: 1 },
    ])
    for (let step = 1; step <= 15; step++) {
      await send('touchMove', [
        { x: middle - 30 - step * 8, y, id: 0 },
        { x: middle + 30 + step * 8, y, id: 1 },
      ])
      await page.waitForTimeout(16)
    }
    await send('touchEnd', [])
    await expect.poll(() => page.evaluate(() => window.visualViewport!.scale)).toBeGreaterThan(1)
    await page.waitForTimeout(800)
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('a second finger during a drag does not fling the line @chromium', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const y = area.y + area.height * 0.4
    const start = area.x + area.width / 2
    const other = area.x + 40
    const send = await touch(page)
    await send('touchStart', [{ x: start, y, id: 0 }])
    for (let step = 1; step <= 4; step++) {
      await send('touchMove', [{ x: start + step * 6, y, id: 0 }])
      await page.waitForTimeout(16)
    }
    const moved = start + 24
    await send('touchStart', [
      { x: moved, y, id: 0 },
      { x: other, y, id: 1 },
    ])
    for (let step = 1; step <= 15; step++) {
      await send('touchMove', [
        { x: moved + step * 8, y, id: 0 },
        { x: other - step, y, id: 1 },
      ])
      await page.waitForTimeout(16)
    }
    await send('touchEnd', [])
    await expect(root(page)).toHaveAttribute('data-drag', '0')
    await page.waitForTimeout(800)
    // The 24 px before the second finger landed is all the line ever saw.
    await expect(count(page)).toHaveText('03 / 06')
  })

  test('one finger still drags the line sideways @chromium', async ({ page }) => {
    await gotoCarousel(page)
    const area = (await root(page).boundingBox())!
    const y = area.y + area.height * 0.4
    const start = area.x + area.width / 2
    const send = await touch(page)
    await send('touchStart', [{ x: start, y, id: 0 }])
    for (let step = 1; step <= 15; step++) {
      await send('touchMove', [{ x: start + step * 10, y, id: 0 }])
      await page.waitForTimeout(16)
    }
    await expect(root(page)).toHaveAttribute('data-drag', '1')
    await send('touchEnd', [])
    await expect(root(page)).toHaveAttribute('data-drag', '0')
    await expect(count(page)).not.toHaveText('03 / 06')
    expect(await page.evaluate(() => window.visualViewport!.scale)).toBe(1)
  })

  test('the arrow button does not stay filled after a tap', async ({ page }) => {
    await gotoCarousel(page)
    await next(page).tap()
    await expect(count(page)).toHaveText('04 / 06')
    await page.waitForTimeout(400) // the 250 ms colour transition
    const fill = await next(page).evaluate((button) => getComputedStyle(button).backgroundColor)
    expect(fill).toBe('rgba(0, 0, 0, 0)')
  })

  test('tapping pause stops autoplay, tapping play starts it again', async ({ page }) => {
    await gotoCarousel(page)
    await pause(page).tap()
    await expect(play(page)).toBeVisible()
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('03 / 06')
    await play(page).tap()
    await expect(count(page)).toHaveText('04 / 06', { timeout: 7_000 })
  })
})

// On a busy main thread an IntersectionObserver delivers several changes in one callback,
// oldest first. Found under the full suite: focus scrolled the carousel out and back within
// 40 ms, and the loop read "out" and stopped while the carousel was on screen.
test.describe('polaroid line when intersection changes arrive batched', () => {
  test.beforeEach(async ({ page }) => {
    await batchIntersectionChanges(page)
  })

  test('the frame loop keeps running', async ({ page }) => {
    await gotoCarousel(page)
    await page.waitForTimeout(500)
    await scrollOutAndBack(page, '.pl-root')
    await next(page).focus()
    await page.keyboard.press('Enter')
    await expect(count(page)).toHaveText('04 / 06')
  })

  test('autoplay keeps running', async ({ page }) => {
    await gotoCarousel(page)
    await page.waitForTimeout(500)
    await scrollOutAndBack(page, '.pl-root')
    await expect(count(page)).toHaveText('04 / 06', { timeout: 6_000 })
  })
})

test.describe('polaroid line under reduced motion', () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test('hangs still with no autoplay, and stays operable', async ({ page }) => {
    await gotoCarousel(page)
    await page.waitForTimeout(6_000)
    await expect(count(page)).toHaveText('03 / 06')
    const transforms = await page
      .locator('.pl-card')
      .evaluateAll((cards) =>
        cards.map((card) => (card as HTMLElement).style.transform).filter(Boolean),
      )
    expect(transforms.length).toBeGreaterThan(0)
    // Written as rotate(0.0000rad); the browser serialises the inline style as rotate(0rad).
    for (const transform of transforms) expect(transform).toMatch(/rotate\(0(\.0+)?rad\)/)
    const transition = await page
      .locator('.pl-print')
      .first()
      .evaluate((print) => getComputedStyle(print).transitionProperty)
    expect(transition).toBe('none')
    await expect(root(page).locator('[aria-live]')).toHaveAttribute('aria-live', 'polite')
    await next(page).click()
    await expect(count(page)).toHaveText('04 / 06')
  })

  test('the pause button is not there, because nothing rotates', async ({ page }) => {
    await gotoCarousel(page)
    await expect(next(page)).toBeVisible()
    await expect(pause(page)).toHaveCount(0)
    await expect(play(page)).toHaveCount(0)
  })

  test('the line jumps instead of sliding (CLAUDE.md rule 5)', async ({ page }) => {
    await gotoCarousel(page)
    const positions = await page.evaluate(async (name) => {
      const card = document.querySelector<HTMLElement>('.pl-card[data-i="3"]')!
      const button = document.querySelector<HTMLElement>(`.pl-btn[aria-label="${name}"]`)!
      const seen = new Set<string>()
      button.click()
      for (let frame = 0; frame < 30; frame++) {
        await new Promise(requestAnimationFrame)
        seen.add(card.style.transform)
      }
      return seen.size
    }, labels.next)
    expect(positions).toBeLessThanOrEqual(2)
  })
})
