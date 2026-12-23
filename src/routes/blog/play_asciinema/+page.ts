import type { PageLoad } from "./$types";
import { getAsciinemaPageData } from "#lib/blog/asciinema.ts";

export const load: PageLoad = ({ url }) => getAsciinemaPageData(url);
