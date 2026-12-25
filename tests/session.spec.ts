import { expect, test } from "@playwright/test";

test("simultaneous API failures trigger one session check and one sign-in", async ({ page }) => {
  let checks = 0;
  let redirects = 0;
  await page.route("**/api/v1/**", (route) => route.fulfill({ status: 401 }));
  await page.route("**/api/session", async (route) => {
    checks++;
    await new Promise((resolve) => setTimeout(resolve, 150));
    await route.fulfill({ status: 401 });
  });
  await page.route("**/oauth2/sign_out?*", (route) => {
    redirects++;
    return route.fulfill({ contentType: "text/html", body: "<h1>Sign in</h1>" });
  });
  await page.goto("/projects?view=all#one");
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  expect(new URL(page.url()).searchParams.get("rd")).toBe("/projects?view=all#one");
  expect(checks).toBe(1);
  expect(redirects).toBe(1);

  // Simulate a broken SSO callback in the same tab.
  await page.goto("/projects");
  await expect(page.getByRole("link", { name: "Sign in again" })).toBeVisible();
  expect(redirects).toBe(1);
});

for (const status of [204, 503]) {
  test("a service 401 does not log out the user when the session check returns " + status, async ({ page }) => {
    await page.route("**/api/v1/**", (route) => route.fulfill({ status: 401 }));
    await page.route("**/api/session", (route) => route.fulfill({ status }));
    const checked = page.waitForResponse("**/api/session");
    await page.goto("/projects");
    await checked;
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole("link", { name: "Sign in again" })).toHaveCount(0);
  });
}

test("forbidden requests never start session recovery", async ({ page }) => {
  let checks = 0;
  await page.route("**/api/v1/**", (route) => route.fulfill({ status: 403 }));
  await page.route("**/api/session", (route) => {
    checks++;
    return route.fulfill({ status: 401 });
  });
  await page.goto("/projects");
  await page.waitForLoadState("networkidle");
  expect(checks).toBe(0);
  await expect(page).toHaveURL(/\/projects$/);
});
