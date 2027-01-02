import path from "node:path";
import { parseArgs } from "node:util";
import { createPost } from "./new-post.js";

const usage = 'Usage: npm run new:post -- <slug> --title "Title" [--lang ru] [--translation-of <slug>]';

try {
	const { values, positionals } = parseArgs({
		allowPositionals: true,
		options: { title: { type: "string" }, lang: { type: "string" }, "translation-of": { type: "string" } },
	});
	if (positionals.length !== 1) throw new Error("Give one slug");
	const { changed, assets } = await createPost({
		slug: positionals[0],
		title: values.title,
		lang: values.lang,
		translationOf: values["translation-of"],
	});
	for (const file of changed) console.log(`Wrote ${path.relative(process.cwd(), file)}`);
	console.log(`Put images in ${path.relative(process.cwd(), assets)}/`);
} catch (error) {
	console.error(`${error.message}\n${usage}`);
	process.exitCode = 1;
}
