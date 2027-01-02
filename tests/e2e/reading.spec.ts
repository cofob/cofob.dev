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

test("lists show one version of each post and switch the language", async ({ page }) => {
	await page.goto("/blog/");
	const cards = page.locator(".cf-post-card");
	await expect(cards).toHaveCount(2);
	await expect(cards.first()).toContainText("Filament settings for Bambu Lab P2S");
	const languages = page.getByRole("navigation", { name: "Post language" });
	await languages.getByRole("link", { name: "Русский" }).click();
	await expect(page).toHaveURL(/\/blog\/lang\/ru\/$/);
	await expect(cards).toHaveCount(2);
	await expect(cards.first()).toContainText("Настройки филамента");
	await expect(languages.getByRole("link", { name: "Русский" })).toHaveAttribute("aria-current", "page");

	await cards.first().click();
	await page.getByRole("link", { name: "3D printing" }).click();
	await expect(page).toHaveURL(/\/blog\/tags\/3d-printing\/lang\/ru\/$/);
	await expect(cards).toHaveCount(1);
	await expect(cards).toContainText("Настройки филамента");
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

test("only opaque stickers have a shadow", async ({ page }) => {
	await page.goto("/blog/codex-start/");
	await expect(page.locator(".cf-sticker").first()).not.toHaveCSS("box-shadow", "none");

	await page.goto("/blog/codex-start-en/");
	const stickers = page.locator(".cf-sticker");
	await expect(stickers).toHaveCount(3);
	for (const sticker of await stickers.all()) await expect(sticker).toHaveCSS("box-shadow", "none");
});
