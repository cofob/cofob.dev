import { loadPostComponent } from "#lib/blog/components.ts";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ data }) => ({ ...data, Post: await loadPostComponent(data.post.slug) });
