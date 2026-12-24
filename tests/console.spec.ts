import { test, expect, type Page, type Request } from "@playwright/test";

const id = "00000000-0000-4000-8000-000000000001";
const org = { id: "00000000-0000-4000-8000-000000000002", name: "Flywheel" };
const path = "/organizations/" + org.id;

async function gateway(
  page: Page,
  routes: Record<string, unknown>,
  handle: (path: string, request: Request) => unknown,
) {
  await page.route("**/api/v1/**", (route) => {
    const request = route.request();
    const key = new URL(request.url()).pathname.slice("/api/v1".length);
    const response = handle(key, request) ?? routes[key];
    if (response === undefined) return route.fulfill({ status: 503 });
    if (response === 403) return route.fulfill({ status: 403 });
    return route.fulfill({ json: response });
  });
}

test("projects work during an identity outage and link existing resources without repeating credentials", async ({
  page,
}) => {
  const source = { id: 33, provider: "s3", credentials: { token: "sensitive" }, dataType: "txt" };
  const storage = {
    id: 41,
    collection: "kb",
    dimensions: "768",
    embeddingModel: "model",
    metric: "cosine",
  };
  const submitted = { name: "Docs", storage, dataSources: [{ ...source, credentials: {} }] };
  const created = { id: 29, ...submitted };
  await gateway(
    page,
    { "/datasources": [source], "/storages": [storage], "/projects/29": created, "/projects": [] },
    (key, request) => {
      if (key === "/projects" && request.method() === "POST") {
        expect(request.postDataJSON()).toEqual(submitted);
        return created;
      }
    },
  );
  await page.goto("/");
  await page.getByRole("link", { name: "New project" }).click();
  await page.getByLabel("Project name").fill("Docs");
  await page.getByRole("checkbox", { name: /s3/ }).check();
  await page.locator("#storage").selectOption("41");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Docs", exact: true })).toBeVisible();
});

test("membership IDs survive a forbidden card lookup and exact email search goes only to user-manager", async ({
  page,
}) => {
  let searches = 0;
  const email = "test@example.org";
  await gateway(
    page,
    {
      "/organizations": [org],
      [path]: org,
      [path + "/members"]: [{ principal_id: id, enabled: true, organization_id: org.id }],
      [path + "/users/batch"]: 403,
    },
    (key, request) => {
      expect(decodeURIComponent(request.url())).not.toContain(email);
      if (key === path + "/users/search") {
        searches++;
        expect(request.method()).toBe("POST");
        expect(request.postDataJSON()).toEqual({ email });
        return [{ principal_id: id, display_name: "Test user" }];
      }
    },
  );
  await page.goto(path);
  await expect(page.locator(".member-row")).toContainText(id);
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  expect(searches).toBe(0);
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator(".member-row")).toContainText("Test user");
  expect(searches).toBe(1);
});

test("settings can change the theme but keep IAM attributes read-only", async ({ page }) => {
  let preferences = { locale: "en", timezone: "auto", theme: "light" };
  await gateway(page, {}, (key, request) => {
    if (key === "/users/me")
      return {
        principal_id: id,
        kind: "human",
        platform_admin: false,
        profile: { display_name: "Test user" },
        preferences,
      };
    if (key === "/users/me/preferences") {
      expect(request.method()).toBe("PATCH");
      preferences = { ...preferences, theme: "dark" };
      expect(request.postDataJSON()).toEqual(preferences);
      return preferences;
    }
  });
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "Test user" })).toBeVisible();
  await expect(page.locator("main input")).toHaveCount(0);
  await page.getByRole("button", { name: "Dark" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
