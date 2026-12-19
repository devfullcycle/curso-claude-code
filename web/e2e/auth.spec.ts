import { expect, test } from "@playwright/test";

// getByRole skips hidden elements, which matters with Cache Components:
// previous routes stay in the DOM, hidden, after client navigation.

test("redirects an anonymous visitor to the login page", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("button", { name: "Sign in" })).toBeVisible();
});

test("login page shows the email and password fields", async ({ page }) => {
  await page.goto("/login");

  await expect(page.getByLabel("Email")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});
