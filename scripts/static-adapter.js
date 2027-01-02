import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import adapter from "@sveltejs/adapter-static";

const output = "build";

export function staticAdapter() {
	const staticSite = adapter({ pages: output });
	return {
		...staticSite,
		async adapt(builder) {
			await staticSite.adapt(builder);
			const root = resolve(builder.root ?? "", output);
			const compressed = await builder.compress(root);
			const paths = new Set(builder.prerendered.paths);
			const redirects = new Map(builder.prerendered.redirects);
			for (const path of paths) {
				if (path === "/" || path === "/404.html") continue;
				const alternate = path.endsWith("/") ? path.slice(0, -1) : `${path}/`;
				if (!paths.has(alternate)) redirects.set(alternate, { location: path, status: 308 });
			}

			const rules = [...redirects].sort(([left], [right]) => left.localeCompare(right));
			if (rules.length > 2000) throw new Error("Workers Static Assets supports up to 2,000 static redirects");
			writeFileSync(
				resolve(root, "_redirects"),
				rules
					.map(([path, { location, status }]) => `${encodeURI(path)} ${encodeURI(decodeURI(location))} ${status}\n`)
					.join(""),
			);
			writeFileSync(
				resolve(root, "_nginx-redirects.conf"),
				[301, 308]
					.map((status) => {
						const entries = rules
							.filter(([, redirect]) => redirect.status === status)
							.map(([path, redirect]) => {
								const pattern = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
								return `\t~^${pattern}$ ${encodeURI(decodeURI(redirect.location))};\n`;
							});
						return `map $uri $cofob_dev_redirect_${status} {\n\tdefault "";\n${entries.join("")}}\n`;
					})
					.join("\n"),
			);
			const baseHeaders = readFileSync(resolve(builder.root ?? "", "deploy/_headers"), "utf8");
			const headers = baseHeaders + routeHeaders(builder.prerendered);
			if (headers.split("\n").filter((line) => line.startsWith("/")).length > 100) {
				throw new Error("Workers Static Assets supports up to 100 header rules");
			}
			writeFileSync(resolve(root, "_headers"), headers);
			writeFileSync(
				resolve(root, ".assetsignore"),
				["/_nginx-redirects.conf", ...compressed.flatMap((file) => [`/${file}.br`, `/${file}.gz`])].join("\n") + "\n",
			);
		},
	};
}

function routeHeaders({ pages, assets }) {
	const rules = [];
	for (const path of pages.keys()) {
		if (path === "/" || (path.startsWith("/blog/") && path !== "/blog/play_asciinema/")) {
			const post = /^\/blog\/[^/]+\/$/.test(path) && !["/blog/archive/", "/blog/tags/"].includes(path);
			const cache = post ? "public, max-age=300, stale-while-revalidate=600" : "public, max-age=300";
			rules.push(`${encodeURI(path)}\n  Cache-Control: ${cache}\n`);
		}
	}
	for (const [path, { type }] of assets) {
		if (type?.startsWith("application/rss+xml") || type?.startsWith("application/atom+xml")) {
			rules.push(`${encodeURI(path)}\n  Content-Type: ${type}\n  Cache-Control: public, max-age=600\n`);
		}
	}
	return `\n${rules.join("\n")}`;
}
