import { defineParams } from "@sveltejs/kit/params";
import { matchListPath } from "#lib/blog/list-path.ts";

export const params = defineParams({
	blogList(value) {
		const path = value.replace(/\/$/, "");
		if (matchListPath(path)) return path;
	},
});
