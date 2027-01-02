import { expect, test } from "@playwright/test";

const origin = process.env.STATIC_TEST_ORIGIN;
test.skip(!origin, "Uses the built site on a static server");

test.beforeEach(async ({ context }) => {
	await context.route("**/*", (route) =>
		new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
	);
});

test("legacy blog links open the canonical tag and language pages", async ({ page }) => {
	await page.goto("/blog/?tag=3D%20printing&lang=ru&page=2");
	await expect(page).toHaveURL(/\/blog\/tags\/3d-printing\/lang\/ru\/$/);
	await expect(page.locator(".cf-post-card").first()).toContainText("Настройки филамента");
	await page.goto("/blog/archive/?lang=ru");
	await expect(page).toHaveURL(/\/blog\/archive\/lang\/ru\/$/);
	await expect(page.getByRole("link", { name: /Настройки филамента/ })).toBeVisible();
});

test("search and translations work after client navigation", async ({ page }) => {
	await page.goto("/blog/");
	await page.getByLabel("Search posts").fill("select Zielony");
	await expect(page.locator(".cf-search-result-card").first()).toBeVisible();
	await page.locator(".cf-search-result-card").first().click();
	await expect(page).toHaveURL(/bambu-lab-p2s-filament-settings\/#pla-green$/);
	await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
		"href",
		"https://cofob.dev/blog/bambu-lab-p2s-filament-settings-ru/",
	);
	await page
		.getByRole("navigation", { name: "Read in another language" })
		.getByRole("link", { name: "Русский" })
		.click();
	await expect(page.getByRole("heading", { level: 1 })).toContainText("Настройки филамента");
});

test("the static recording page accepts only local hashed recordings", async ({ page }) => {
	await page.goto("/blog/play_asciinema/?url=%2Fblog%2Fcodex-start%2Fcodex-start-demo.0607f3aebac2.cast");
	await expect(page.locator("[data-cf-asciinema-player]")).toHaveAttribute("data-state", "ready");
	await page.goto("/blog/play_asciinema/?url=https%3A%2F%2Fexample.invalid%2Ftest.cast");
	await expect(page.getByText("Asciinema source must be a local content-hashed .cast asset")).toBeVisible();
});

test.describe("without JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("lists, tags and translated archives are server-rendered", async ({ page }) => {
		await page.goto("/blog/");
		await expect(page.getByRole("heading", { level: 1, name: "Blog" })).toBeVisible();
		await page.getByRole("navigation", { name: "Post language" }).getByRole("link", { name: "Русский" }).click();
		await expect(page).toHaveURL(/\/blog\/lang\/ru\/$/);
		await page
			.getByRole("navigation", { name: "Filter posts by tag" })
			.getByRole("link", { name: "3D printing" })
			.click();
		await expect(page).toHaveURL(/\/blog\/tags\/3d-printing\/lang\/ru\/$/);
		await expect(page.locator(".cf-post-card").first()).toContainText("Настройки филамента");
	});

	test("pagination links open prerendered pages", async ({ page }) => {
		test.skip(!process.env.STATIC_TEST_PAGINATION, "Requires the pagination fixture build");
		await page.goto("/blog/");
		await page.locator('main a[href="/blog/page/2/"]').first().click();
		await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
		await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://cofob.dev/blog/page/2/");
		await expect(page.getByText("Showing 3 of 13 posts")).toBeVisible();
	});
});

test("legacy pagination opens the same second page", async ({ page }) => {
	test.skip(!process.env.STATIC_TEST_PAGINATION, "Requires the pagination fixture build");
	await page.goto("/blog/?page=2");
	await expect(page).toHaveURL(/\/blog\/page\/2\/$/);
	await expect(page.getByText("Showing 3 of 13 posts")).toBeVisible();
});
