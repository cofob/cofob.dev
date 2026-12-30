import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const port = 42000 + (process.pid % 1000);
const origin = `http://127.0.0.1:${port}`;
const executable = process.platform === "win32" ? "node_modules/.bin/vite.cmd" : "./node_modules/.bin/vite";
// The Cloudflare adapter runs the built Worker in workerd during `vite preview`.
const server = spawn(executable, ["preview", "--port", String(port), "--strictPort", "--host", "127.0.0.1"], {
	env: { ...process.env, BLOG_ASSETS_PREPARED: "1", DEPLOY_TARGET: "cloudflare" },
	detached: process.platform !== "win32",
	stdio: ["ignore", "pipe", "pipe"],
});

let serverOutput = "";
server.stdout.on("data", (chunk) => (serverOutput += chunk));
server.stderr.on("data", (chunk) => (serverOutput += chunk));

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitForServer() {
	for (let attempt = 0; attempt < 100; attempt += 1) {
		if (server.exitCode !== null) throw new Error(`Preview server exited before startup:\n${serverOutput}`);
		try {
			const response = await fetch(`${origin}/`);
			if (response.ok) return response;
		} catch {
			// The preview server is still starting.
		}
		await delay(100);
	}
	throw new Error(`Preview server did not start in time:\n${serverOutput}`);
}

try {
	const home = await waitForServer();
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

	const keys = await fetch(`${origin}/keys`);
	assert.equal(keys.status, 200);
	assert.match(keys.headers.get("content-type") ?? "", /^text\/plain/);
	assert.equal(keys.headers.get("cache-control"), "public, max-age=3600");
	assert.match(await keys.text(), /cofob keys/);

	const blog = await fetch(`${origin}/blog/`);
	assert.equal(blog.status, 200);
	assert.match(await blog.text(), /codex-start/);

	const post = await fetch(`${origin}/blog/codex-start/`);
	assert.equal(post.status, 200);
	const postText = await post.text();
	assert.match(postText, /Codex в отдельном контейнере/);
	assert.ok(postText.includes("https://sticks.cfb.wtf/the-gates-of-orgrimmar/005.3de660f58515.webp"));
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

	const taggedBlog = await fetch(`${origin}/blog/?tag=PROJECT`, { redirect: "manual" });
	assert.equal(taggedBlog.status, 301);
	assert.equal(taggedBlog.headers.get("location"), "/blog/tags/project/");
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

	const license = await fetch(`${origin}/license/`);
	assert.equal(license.status, 200);
	const licenseText = await license.text();
	assert.match(licenseText, /Original cofob.dev source code and website content/);
	assert.match(licenseText, /source code, software, documentation, website content/);

	const robots = await fetch(`${origin}/robots.txt`);
	assert.equal(robots.status, 200);
	assert.match(await robots.text(), /Content-Signal: ai-train=no, search=yes, ai-input=yes/);

	const rsl = await fetch(`${origin}/rsl.xml`);
	assert.equal(rsl.status, 200);
	assert.match(rsl.headers.get("content-type") ?? "", /^application\/xml/);

	const tdm = await fetch(`${origin}/.well-known/tdmrep.json`);
	assert.equal(tdm.status, 200);
	assert.deepEqual(await tdm.json(), [{ location: "/", "tdm-reservation": 1 }]);

	const translation = await (await fetch(`${origin}/blog/codex-start-en/`)).text();
	assert.match(translation, /hreflang="ru" href="https:\/\/cofob\.dev\/blog\/codex-start\/"/);

	const draft = await fetch(`${origin}/blog/example-post/`);
	assert.equal(draft.status, 404);

	const missing = await fetch(`${origin}/missing`);
	assert.equal(missing.status, 404);

	const sitemap = await fetch(`${origin}/sitemap.xml`);
	assert.equal(sitemap.status, 200);
	assert.match(sitemap.headers.get("content-type") ?? "", /^application\/xml/);
	assert.equal(sitemap.headers.get("cache-control"), "public, max-age=3600");
	assert.match(await sitemap.text(), /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);

	const rss = await fetch(`${origin}/rss.xml`);
	assert.equal(rss.status, 200);
	assert.match(rss.headers.get("content-type") ?? "", /^application\/rss\+xml/);

	const atom = await fetch(`${origin}/atom.xml`);
	assert.equal(atom.status, 200);
	assert.match(atom.headers.get("content-type") ?? "", /^application\/atom\+xml/);

	console.log("Cloudflare adapter smoke tests passed");
} finally {
	if (server.exitCode === null) {
		if (process.platform === "win32") server.kill("SIGTERM");
		else process.kill(-server.pid, "SIGTERM");
	}
}
