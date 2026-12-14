import { expect, test } from "@playwright/test";

/* These four specs are the contracts the two reviews found unproven: a reveal
   that settles, a reveal that does NOT settle offscreen, a capture URL that
   leaves nothing behind, and a marquee that actually moves. */

test("a reveal inside the first viewport settles to full opacity", async ({ page }) => {
  await page.goto("/");

  // The opt-in class is the precondition: without it every assertion below
  // would pass on a page that had simply given up on animating.
  await expect(page.locator("html")).toHaveClass(/js-reveal/);

  const first = page.locator(".reveal").first();
  await expect(first).toHaveClass(/is-in/, { timeout: 6000 });

  // The class starts the transition; it does not finish it. Reading opacity on
  // the next frame reads the transition at t=0, which is still 0 — the value
  // has to be polled until it settles, or this asserts on the wrong instant and
  // fails on a page that is working correctly.
  await expect
    .poll(() => first.evaluate((el) => Number(getComputedStyle(el).opacity)), {
      timeout: 4000,
      message: "a revealed block never reached full opacity",
    })
    .toBeGreaterThan(0.95);
});

test("the failsafe does not force-settle a reveal below the fold", async ({ page }) => {
  await page.goto("/");
  const last = page.locator(".reveal").last();

  // 2.5s is the in-viewport failsafe; wait past it. A block that was never on
  // screen must still be waiting for its observer, which is what keeps the
  // animation alive for the whole page instead of killing it after one tick.
  await page.waitForTimeout(3200);

  await expect(last).not.toHaveClass(/is-in/);
  await expect(page.locator("html")).toHaveClass(/js-reveal/);
});

test("?static renders settled content and leaves the address bar clean", async ({ page }) => {
  await page.goto("/?static");

  // No opt-in class means no waiting content: this is the frame screenshots
  // and shared links should get.
  await expect(page.locator("html")).not.toHaveClass(/js-reveal/);

  const opacity = await page
    .locator(".reveal")
    .first()
    .evaluate((el) => getComputedStyle(el).opacity);
  expect(opacity).toBe("1");

  // And the flag is gone, so the next navigation is not still a capture.
  await expect(page).toHaveURL(/\/$/);
  expect(page.url()).not.toContain("static");
});

test("the marquee band has declared keyframes and is moving", async ({ page }) => {
  await page.goto("/");
  const track = page.locator(".marquee-band__track");
  await expect(track).toHaveCount(1);

  // Deliberately no scrollIntoViewIfNeeded: this element is mid-translation on
  // every frame, so Playwright's stability gate would block for 30s waiting for
  // the exact motion under test to stop. Computed style is readable offscreen.
  await expect(track).toHaveCSS("animation-name", "marquee");

  const before = await track.evaluate((el) => getComputedStyle(el).transform);
  await page.waitForTimeout(700);
  const after = await track.evaluate((el) => getComputedStyle(el).transform);

  expect(after).not.toBe(before);
});
