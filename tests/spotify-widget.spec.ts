import { test, expect } from "@playwright/test";

// The Spotify widget must never render blank: when the proxy fails it falls
// back to the generated snapshot, and as a last resort offers a profile link.

const proxyGlob = "**/*.workers.dev/**";

test.describe("spotify widget resilience", () => {
  test("renders tracks when the proxy responds", async ({ page }) => {
    await page.route(proxyGlob, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          tracks: [
            {
              title: "Mock Track One",
              artist: "Mock Artist",
              albumArt: "",
              playedAt: new Date().toISOString(),
              url: "https://open.spotify.com/",
            },
          ],
          nowPlaying: null,
        }),
      }),
    );

    await page.goto("/");
    await page.locator(".spotify-widget").scrollIntoViewIfNeeded();
    await expect(page.locator(".spotify-widget")).toBeVisible();
    await expect(page.locator(".spotify-entry strong").first()).toContainText("Mock Track One");
  });

  test("falls back gracefully when the proxy fails", async ({ page }) => {
    await page.route(proxyGlob, (route) => route.abort("failed"));

    await page.goto("/");
    await page.locator(".spotify-widget").scrollIntoViewIfNeeded();
    await expect(page.locator(".spotify-widget")).toBeVisible();

    // Either the snapshot fallback track or the actionable empty state must show.
    const fallback = page.locator(".spotify-entry", { hasText: "Open Spotify" });
    const emptyState = page.locator(".live-empty", { hasText: "Signal weak" });
    await expect(fallback.or(emptyState).first()).toBeVisible();
  });

  test("handles a malformed proxy payload without crashing", async ({ page }) => {
    await page.route(proxyGlob, (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ tracks: null, nowPlaying: null }),
      }),
    );

    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/");
    await page.locator(".spotify-widget").scrollIntoViewIfNeeded();
    await expect(page.locator(".spotify-widget")).toBeVisible();

    const fallback = page.locator(".spotify-entry", { hasText: "Open Spotify" });
    const emptyState = page.locator(".live-empty", { hasText: "Signal weak" });
    await expect(fallback.or(emptyState).first()).toBeVisible();
    expect(errors).toEqual([]);
  });
});
