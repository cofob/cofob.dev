/** Name of a language in the language itself, such as "English" or "Русский". */
export function languageName(lang: string): string {
	const name = new Intl.DisplayNames(lang, { type: "language" }).of(lang) ?? lang;
	return name.charAt(0).toLocaleUpperCase(lang) + name.slice(1);
}

export function formatPostDate(value: string, lang = "en"): string {
	const [year, month, day] = value.slice(0, 10).split("-").map(Number);
	return new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(
		new Date(Date.UTC(year, month - 1, day, 12)),
	);
}
