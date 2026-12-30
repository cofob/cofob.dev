import { expect, test } from "@playwright/test";

test("post images follow the theme without a reload or an extra download", async ({ page }) => {
	const requests: string[] = [];
	page.on("request", (request) => requests.push(request.url()));
	await page.emulateMedia({ colorScheme: "light" });
	await page.goto("/blog/example-post/");
	const light = page.locator(".cf-prose .cf-responsive-image__light");
	const dark = page.locator(".cf-prose .cf-responsive-image__dark");
	await light.scrollIntoViewIfNeeded();
	await expect(light).toBeVisible();
	await expect(dark).toBeHidden();
	await expect.poll(() => requests.some((url) => /\/diagram\.[a-f0-9]/.test(url))).toBe(true);
	expect(requests.some((url) => url.includes("/diagram.dark."))).toBe(false);

	await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
	await expect(dark).toBeVisible();
	await expect(light).toBeHidden();
	await expect.poll(() => requests.some((url) => url.includes("/diagram.dark."))).toBe(true);
});
