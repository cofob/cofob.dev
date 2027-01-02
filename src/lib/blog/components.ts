import { postLoaders } from "virtual:blog-components";
import type { PostComponent } from "./types";

/** Load the component of one post, so that a page does not include the other posts. */
export async function loadPostComponent(slug: string): Promise<PostComponent> {
	const load = postLoaders[slug];
	if (!load) throw new Error(`Missing component for post ${slug}`);
	return (await load()).default;
}
