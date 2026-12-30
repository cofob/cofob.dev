import { expect, test } from "@playwright/test";

test("table of contents and section links lead to headings", async ({ page }) => {
	await page.goto("/blog/bambu-lab-p2s-filament-settings/");
	const contents = page.getByRole("navigation", { name: "On this page" });
	await contents.getByRole("link", { name: "PLA Green" }).click();
	await expect(page).toHaveURL(/#pla-green$/);
	await expect(page.getByRole("heading", { name: "PLA Green" })).toBeInViewport();
	await expect(page.getByRole("link", { name: "Link to section PLA Red" })).toHaveAttribute("href", "#pla-red");
});

test("code blocks copy the complete source", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await page.goto("/blog/example-post/");
	await page.waitForLoadState("networkidle");
	await page.getByRole("button", { name: "Copy ts code" }).click();
	await expect(page.getByText("Copied", { exact: true })).toBeVisible();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("const supportsMdsvex = true;");
});

test("search finds the text of a post and leads to its section", async ({ page }) => {
	await page.goto("/blog/");
	await expect(async () => {
		await page.getByLabel("Search posts").fill("");
		await page.getByLabel("Search posts").fill("select Zielony");
		await expect(page.getByText("1 result", { exact: true })).toBeVisible({ timeout: 1_000 });
	}).toPass();
	const result = page.locator(".cf-search-result-card");
	await expect(result.locator("mark")).toHaveText("select Zielony");
	await result.click();
	await expect(page).toHaveURL(/\/blog\/bambu-lab-p2s-filament-settings\/?#pla-green$/);
});
