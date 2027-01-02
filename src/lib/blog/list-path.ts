import { DEFAULT_LANGUAGE } from "./language";

export interface ListOptions {
	page?: number;
	lang?: string;
}

const listPath = /^(?:lang\/([a-z]{2,3})(?:\/|$))?(?:page\/([1-9]\d*))?$/;

export function matchListPath(path: string): boolean {
	return listPath.test(path);
}

export function parseListPath(path: string) {
	const [, lang = DEFAULT_LANGUAGE, page = "1"] = listPath.exec(path) ?? [];
	return { lang, page: Number(page) };
}

export function listPathFor({ page = 1, lang = DEFAULT_LANGUAGE }: ListOptions = {}): string {
	return [lang === DEFAULT_LANGUAGE ? "" : `lang/${lang}`, page > 1 ? `page/${page}` : ""].filter(Boolean).join("/");
}
