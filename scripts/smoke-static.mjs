import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync, readdirSync } from "node:fs";
import { spawn } from "node:child_process";
import { resolve } from "node:path";

const assets = resolve(process.env.STATIC_ASSETS_DIR ?? "build");
const providedOrigin = process.env.STATIC_ORIGIN;
const server = providedOrigin
	? undefined
	: spawn(
			process.execPath,
			[
				"node_modules/wrangler/bin/wrangler.js",
				"dev",
				"--local",
				"--config",
				"wrangler.jsonc",
				"--assets",
				assets,
				"--ip",
				"127.0.0.1",
				"--port",
				"0",
				"--inspector-port",
				"0",
				"--show-interactive-dev-session=false",
			],
			{
				env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" },
				detached: process.platform !== "win32",
				stdio: ["ignore", "pipe", "pipe"],
			},
		);
const exited = server && once(server, "exit");
let serverOutput = "";
server?.stdout.on("data", (chunk) => (serverOutput += chunk));
server?.stderr.on("data", (chunk) => (serverOutput += chunk));

async function waitForOrigin() {
	if (providedOrigin) return providedOrigin;
	for (let attempt = 0; attempt < 100; attempt += 1) {
		if (server.exitCode !== null || server.signalCode !== null) {
			throw new Error(`Workers Static Assets exited before startup:\n${serverOutput}`);
		}
		const origin = serverOutput.match(/Ready on (http:\/\/127\.0\.0\.1:\d+)/)?.[1];
		if (origin) return origin;
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	throw new Error(`Workers Static Assets did not start in time:\n${serverOutput}`);
}

try {
	const origin = await waitForOrigin();
	const home = await fetch(`${origin}/`);
	assert.equal(home.status, 200);
	assert.equal(home.headers.get("x-content-type-options"), "nosniff");
	assert.equal(home.headers.get("strict-transport-security"), "max-age=31536000; includeSubDomains; preload");
	assert.equal(home.headers.get("cache-control"), "public, max-age=300");
	const homeHtml = await home.text();
	assert.match(homeHtml, /Hi! I/);
	assert.match(homeHtml, /application\/ld\+json/);
	assert.match(homeHtml, /content="1200" property="og:image:width"/);
	const socialPath = homeHtml.match(/content="https:\/\/cofob\.dev([^"?]+)" property="og:image"/)?.[1];
	assert.ok(socialPath);
	const social = await fetch(`${origin}${socialPath}`);
	assert.equal(social.status, 200);
	assert.match(social.headers.get("content-type") ?? "", /^image\/png/);

	const blog = await fetch(`${origin}/blog/`);
	assert.equal(blog.status, 200);
	assert.match(await blog.text(), /codex-start/);

	const post = await fetch(`${origin}/blog/codex-start/`);
	assert.equal(post.status, 200);
	const postText = await post.text();
	assert.match(postText, /Codex в отдельном контейнере/);
	assert.ok(postText.includes("https://sticks.cfb.wtf/the-gates-of-orgrimmar/005.3de660f58515.webp"));
	assert.match(postText, /Открыть запись в плеере/);
	assert.doesNotMatch(postText, /Загрузка плеера/);
	const recording = await fetch(`${origin}/blog/codex-start/codex-start-demo.0607f3aebac2.cast`);
	assert.equal(recording.status, 200);
	assert.equal((await recording.arrayBuffer()).byteLength, 269_629);
	for (const face of ["regular", "bold", "italic", "bold-italic"]) {
		const font = await fetch(`${origin}/fonts/meslo/${face}.woff2`);
		assert.equal(font.status, 200);
		assert.match(font.headers.get("content-type") ?? "", /^font\/woff2/);
		assert.equal(
			Buffer.from(await font.arrayBuffer())
				.subarray(0, 4)
				.toString(),
			"wOF2",
		);
	}

	const searchIndex = await fetch(`${origin}/blog/search.json`);
	assert.equal(searchIndex.status, 200);
	assert.match(searchIndex.headers.get("content-type") ?? "", /^application\/json/);
	assert.ok((await searchIndex.json()).some((entry) => entry.slug === "codex-start" && entry.tags.includes("project")));

	const blogRedirect = await fetch(`${origin}/blog?tag=PROJECT`, { redirect: "manual" });
	assert.equal(blogRedirect.status, 308);
	assert.equal(new URL(blogRedirect.headers.get("location"), origin).pathname, "/blog/");
	assert.equal(new URL(blogRedirect.headers.get("location"), origin).search, "?tag=PROJECT");

	const tagPage = await fetch(`${origin}/blog/tags/project/`);
	assert.equal(tagPage.status, 200);
	const tagPageText = await tagPage.text();
	assert.match(tagPageText, /codex-start/);
	assert.match(tagPageText, /<link rel="canonical" href="https:\/\/cofob\.dev\/blog\/tags\/project\/"/);
	assert.equal((await fetch(`${origin}/blog/tags/missing/`)).status, 404);
	assert.equal((await fetch(`${origin}/blog/archive/`)).status, 200);
	for (const [feedPath, type, absent] of [
		["/blog/tags/project/rss.xml", "application/rss+xml", /filament-settings/],
		["/blog/tags/project/atom.xml", "application/atom+xml", /filament-settings/],
		["/blog/feeds/ru/rss.xml", "application/rss+xml", /codex-start-en/],
		["/blog/feeds/ru/atom.xml", "application/atom+xml", /codex-start-en/],
	]) {
		const feed = await fetch(`${origin}${feedPath}`);
		assert.equal(feed.status, 200);
		assert.ok(feed.headers.get("content-type")?.startsWith(type));
		const feedText = await feed.text();
		assert.match(feedText, /codex-start/);
		assert.doesNotMatch(feedText, absent);
	}
	assert.equal((await fetch(`${origin}/blog/feeds/de/rss.xml`)).status, 404);

	const translation = await (await fetch(`${origin}/blog/codex-start-en/`)).text();
	assert.match(translation, /hreflang="ru" href="https:\/\/cofob\.dev\/blog\/codex-start\/"/);

	const draft = await fetch(`${origin}/blog/example-post/`);
	assert.equal(draft.status, 404);

	const license = await fetch(`${origin}/license/`);
	assert.equal(license.status, 200);
	const licenseText = await license.text();
	assert.match(licenseText, /Original cofob.dev source code and website content/);
	assert.match(licenseText, /source code, software, documentation, website content/);

	const robots = await fetch(`${origin}/robots.txt`);
	assert.equal(robots.status, 200);
	const robotsText = await robots.text();
	assert.match(robotsText, /User-agent: GPTBot[\s\S]*?Disallow: \//);
	assert.match(robotsText, /Content-Signal: ai-train=no, search=yes, ai-input=yes/);

	const rsl = await fetch(`${origin}/rsl.xml`);
	assert.equal(rsl.status, 200);
	assert.match(await rsl.text(), /<prohibits type="usage">ai-train<\/prohibits>/);

	const tdm = await fetch(`${origin}/.well-known/tdmrep.json`);
	assert.equal(tdm.status, 200);
	assert.deepEqual(await tdm.json(), [{ location: "/", "tdm-reservation": 1 }]);

	const keys = await fetch(`${origin}/keys`);
	assert.equal(keys.status, 200);
	assert.match(keys.headers.get("content-type") ?? "", /^text\/plain/);
	assert.equal(keys.headers.get("cache-control"), "public, max-age=3600");
	assert.match(await keys.text(), /cofob keys/);

	const sitemap = await fetch(`${origin}/sitemap.xml`);
	assert.equal(sitemap.status, 200);
	assert.match(sitemap.headers.get("content-type") ?? "", /^application\/xml/);
	const sitemapText = await sitemap.text();
	assert.match(sitemapText, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);
	assert.match(sitemapText, /<loc>https:\/\/cofob\.dev\/blog\/lang\/ru\/<\/loc>/);
	assert.match(sitemapText, /hreflang="ru" href="https:\/\/cofob\.dev\/blog\/tags\/project\/lang\/ru\/"/);

	const rss = await fetch(`${origin}/rss.xml`);
	assert.equal(rss.status, 200);
	assert.match(rss.headers.get("content-type") ?? "", /^application\/rss\+xml/);
	const rssText = await rss.text();
	assert.match(rssText, /<rss/);
	assert.match(rssText, /@cofob wrote:/);
	assert.match(rssText, /\/blog\/play_asciinema\/\?url=%2Fblog%2Fcodex-start%2F/);
	assert.match(rssText, /<media:content [^>]*medium="image"/);
	assert.match(
		rssText,
		/<content:encoded><!\[CDATA\[[\s\S]*?<img src="https:\/\/cofob\.dev\/blog\/codex-start\/social\./,
	);
	assert.doesNotMatch(rssText, /chat-avatar|Загрузка плеера/);

	const atom = await fetch(`${origin}/atom.xml`);
	assert.equal(atom.status, 200);
	assert.match(atom.headers.get("content-type") ?? "", /^application\/atom\+xml/);
	const atomText = await atom.text();
	assert.match(atomText, /<feed/);
	assert.match(atomText, /@cofob wrote:/);
	assert.match(atomText, /<link rel="enclosure" href="https:\/\/cofob\.dev\/blog\/codex-start\/social\./);
	assert.match(
		atomText,
		/<content type="html"[^>]*>[\s\S]*?&lt;img src=&quot;https:\/\/cofob\.dev\/blog\/codex-start\/social\./,
	);
	assert.doesNotMatch(atomText, /chat-avatar|Загрузка плеера/);

	const player = await fetch(`${origin}/blog/play_asciinema/`);
	assert.equal(player.status, 200);
	assert.match(await player.text(), /<title>Terminal recording/);

	for (const path of [
		"/pgp",
		"/keys",
		"/keys-git",
		"/keys-git.asc",
		"/keys.asc",
		"/9AC4AC29.asc",
		"/9AC4AC29.rev",
		"/B8DDB818.asc",
	]) {
		const response = await fetch(`${origin}${path}`);
		assert.equal(response.status, 200, path);
		assert.equal(response.headers.get("content-type"), "text/plain", path);
		assert.equal(response.headers.get("cache-control"), "public, max-age=3600", path);
		assert.ok((await response.text()).length > 100, path);
	}
	const health = await fetch(`${origin}/healthz`);
	assert.equal(health.status, 200);
	assert.equal(health.headers.get("cache-control"), "no-store");
	assert.equal(await health.text(), "ok\n");

	const languageList = await fetch(`${origin}/blog/lang/ru/`);
	assert.equal(languageList.status, 200);
	assert.match(await languageList.text(), /Настройки филамента/);

	// Each post must have its own browser chunk.
	const clientRoot = `${assets}/_app`;
	const clientScripts = readdirSync(clientRoot, { recursive: true }).filter((file) => file.endsWith(".js"));
	const chunksWith = (text) =>
		clientScripts.filter((file) => readFileSync(`${clientRoot}/${file}`, "utf8").includes(text));
	const codexChunks = chunksWith("До этого был pi-start");
	const filamentChunks = chunksWith("This is where I keep tested filament");
	assert.equal(codexChunks.length, 1);
	assert.equal(filamentChunks.length, 1);
	assert.notEqual(codexChunks[0], filamentChunks[0]);

	const missing = await fetch(`${origin}/missing`);
	assert.equal(missing.status, 404);
	assert.match(await missing.text(), /Page not found/);

	console.log(`Static smoke tests passed on ${origin}`);
} finally {
	if (server && server.exitCode === null && server.signalCode === null) {
		if (process.platform === "win32") server.kill("SIGTERM");
		else process.kill(-server.pid, "SIGTERM");
	}
	await exited;
}
