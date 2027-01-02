import { expect, test } from "@playwright/test";

async function visibleThemeToggle(page: import("@playwright/test").Page) {
	const toggle = page.locator(".cf-theme-toggle");
	// A click on the mobile navbar trigger is lost if it lands before hydration, so retry until it opens.
	await expect(async () => {
		if (!(await toggle.isVisible())) await page.locator("[data-cf-navbar-trigger]").click();
		await expect(toggle).toBeVisible({ timeout: 1_000 });
	}).toPass();
	return toggle;
}

test("theme preference cycles and persists across reloads", async ({ page }) => {
	await page.goto("/");
	await page.evaluate(() => localStorage.removeItem("cf-theme"));
	await page.reload();

	let toggle = await visibleThemeToggle(page);
	await expect(toggle).toHaveAttribute("data-preference", "system");
	// Before hydration, a click is lost, and hydration closes a mobile menu that is already open. Retry both.
	await expect(async () => {
		// A visitor who never chose a theme must keep following the system.
		if ((await toggle.getAttribute("data-preference")) === "system") {
			expect(await page.evaluate(() => localStorage.getItem("cf-theme"))).toBeNull();
			await (await visibleThemeToggle(page)).click({ timeout: 1_000 });
		}
		await expect(toggle).toHaveAttribute("data-preference", "light", { timeout: 1_000 });
	}).toPass();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
	await expect.poll(() => page.evaluate(() => localStorage.getItem("cf-theme"))).toBe("light");

	await page.reload();
	toggle = await visibleThemeToggle(page);
	await expect(toggle).toHaveAttribute("data-preference", "light");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

	await expect(async () => {
		if ((await toggle.getAttribute("data-preference")) === "light") {
			await (await visibleThemeToggle(page)).click({ timeout: 1_000 });
		}
		await expect(toggle).toHaveAttribute("data-preference", "dark", { timeout: 1_000 });
	}).toPass();
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
	await page.reload();
	toggle = await visibleThemeToggle(page);
	await expect(toggle).toHaveAttribute("data-preference", "dark");
	await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("mobile navbar opens and remains keyboard operable", async ({ page }, testInfo) => {
	test.skip(testInfo.project.name !== "mobile", "The disclosure is shown only at mobile widths.");
	await page.goto("/");

	const trigger = page.locator("[data-cf-navbar-trigger]");
	const navbar = page.locator("[data-cf-navbar]");
	await expect(trigger).toBeVisible();
	// Before hydration, the native disclosure opens but the controller does not set the state.
	await expect(async () => {
		if ((await navbar.getAttribute("data-state")) !== "open") {
			await trigger.focus();
			await page.keyboard.press("Enter");
		}
		await expect(navbar).toHaveAttribute("data-state", "open", { timeout: 1_000 });
	}).toPass();
	await expect(page.getByRole("link", { name: "Blog" })).toBeVisible();

	await page.keyboard.press("Escape");
	await expect(page.locator("[data-cf-navbar]")).toHaveAttribute("data-state", "closed");
});

test("collapsed navbar keeps the home hero within the tablet rhythm", async ({ page }) => {
	await page.setViewportSize({ width: 790, height: 500 });
	await page.goto("/");

	const spacing = await page.evaluate(() => {
		const navbar = document.querySelector<HTMLElement>(".cf-navbar")?.getBoundingClientRect();
		const trigger = document.querySelector<HTMLElement>("[data-cf-navbar-trigger]")?.getBoundingClientRect();
		const heading = document.querySelector<HTMLElement>("main h1")?.getBoundingClientRect();
		if (!navbar || !trigger || !heading) throw new Error("Expected navbar, trigger, and home heading");
		return {
			rightInset: navbar.right - trigger.right,
			contentGap: heading.top - navbar.bottom,
		};
	});

	expect(spacing.rightInset).toBe(16);
	expect(spacing.contentGap).toBe(40);
});

test("blog search and tag filtering preserve their behavior", async ({ page }) => {
	await page.goto("/blog/");
	// Input before hydration does not start the search, so retry until the result shows.
	await expect(async () => {
		await page.getByLabel("Search posts").fill("");
		await page.getByLabel("Search posts").fill("vibecoding");
		await expect(page.getByText("1 result", { exact: true })).toBeVisible({ timeout: 1_000 });
	}).toPass();
	const result = page.locator(".cf-search-result-card").first();
	await expect(result).toContainText("codex-start");
	await expect(result.locator("mark")).toContainText("vibecoding");

	await page.getByLabel("Search posts").fill("");
	const filters = page.getByRole("navigation", { name: "Filter posts by tag" });
	await filters.getByRole("link", { name: "3D printing" }).click();
	await expect(page).toHaveURL(/\/blog\/tags\/3d-printing\/$/);
	await expect(page.getByText("Showing 1 of 1 posts", { exact: true })).toBeVisible();
	await expect(page.locator(".cf-post-card").first()).toContainText("Bambu Lab P2S");
});

test("asciinema recordings hydrate into the design-system player", async ({ page }) => {
	await page.goto("/blog/codex-start/");
	const player = page.locator("[data-cf-asciinema-player]").first();
	await expect(player).toHaveAttribute("data-state", "ready");
	await expect(player.locator("[data-cf-asciinema-player-stage]")).toBeVisible();
	await expect(player.locator("[data-cf-asciinema-player-fallback]")).toBeHidden();
	await expect(player.locator(".ap-player")).toBeVisible();
});

test("terminal waits for local Meslo Nerd Font before measuring cells", async ({ page }) => {
	let releaseFonts!: () => void;
	const fontGate = new Promise<void>((resolve) => {
		releaseFonts = resolve;
	});
	const requestedFonts = new Set<string>();
	await page.route("**/fonts/meslo/*.woff2", async (route) => {
		requestedFonts.add(route.request().url());
		await fontGate;
		await route.continue();
	});
	await page.goto("/blog/codex-start/");
	const figure = page.locator('figure[aria-label="Демонстрация codex-start в терминале"]').first();
	await expect.poll(() => requestedFonts.size).toBe(4);
	await expect(figure.getByRole("link", { name: "Открыть запись в плеере" })).toBeVisible();
	await expect(page.locator(".ap-term")).toHaveCount(0);
	releaseFonts();
	await expect(page.locator("[data-cf-asciinema-player]").first()).toHaveAttribute("data-state", "ready");
	await expect(page.locator(".ap-term").first()).toHaveCSS("font-family", '"MesloLGS NF", monospace');
	const faces = await page.evaluate(() =>
		Array.from(document.fonts)
			.filter((font) => font.family.replaceAll('"', "") === "MesloLGS NF")
			.map((font) => ({ weight: font.weight, style: font.style, status: font.status })),
	);
	expect(faces).toHaveLength(4);
	expect(faces.every((font) => font.status === "loaded")).toBe(true);
	const fallback = new URL(
		(await page.locator("[data-cf-asciinema-player-fallback-link]").first().getAttribute("href")) ?? "",
		page.url(),
	);
	await page.goto(fallback.href);
	await expect(page.locator(".ap-term")).toHaveCSS("font-family", '"MesloLGS NF", monospace');
});

test("terminal playback remains available if font requests fail", async ({ page }) => {
	await page.route("**/fonts/meslo/*.woff2", (route) => route.abort());
	await page.goto("/blog/codex-start/");
	await expect(page.locator("[data-cf-asciinema-player]").first()).toHaveAttribute("data-state", "ready");
	await expect(page.locator(".ap-player").first()).toBeVisible();
});

test("representative pages do not create page-level overflow", async ({ page }) => {
	for (const path of ["/", "/blog/", "/blog/codex-start/", "/blog/example-post/", "/license/"]) {
		await page.goto(path);
		await expect
			.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth))
			.toBe(true);
	}
});

test("article terminal blocks have prose spacing before and after player hydration", async ({ page }) => {
	await page.route("**/*.cast", (route) => route.abort());
	await page.goto("/blog/codex-start/");
	const checkSpacing = async () => {
		const gaps = await page.evaluate(() => {
			const terminal = document.querySelector('.cf-prose figure[aria-label="Установка codex-start"]');
			const player = document.querySelector('.cf-prose figure[aria-label="Демонстрация codex-start в терминале"]');
			const notice = player?.nextElementSibling;
			if (!terminal || !player || !notice) throw new Error("Expected article blocks");
			return [
				player.getBoundingClientRect().top - terminal.getBoundingClientRect().bottom,
				notice.getBoundingClientRect().top - player.getBoundingClientRect().bottom,
			];
		});
		// Code blocks and figures have 1em. Alerts have 1.5em.
		expect(gaps).toEqual([16, 24]);
	};
	await checkSpacing();
	await page.unroute("**/*.cast");
	await page.reload();
	await expect(page.locator("[data-cf-asciinema-player]").first()).toHaveAttribute("data-state", "ready");
	await checkSpacing();
});

for (const theme of ["light", "dark"] as const) {
	test(`@visual home page has an intentional ${theme} DS snapshot`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
		await page.goto("/");
		await page.evaluate((preference) => localStorage.setItem("cf-theme", preference), theme);
		await page.reload();
		await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
		await page.evaluate(() => document.fonts.ready);
		await expect(page).toHaveScreenshot(`home-${theme}.png`, {
			animations: "disabled",
			fullPage: true,
		});
	});
}
