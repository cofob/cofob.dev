/** Texts around an article. They use the language of the post, not of the site. */
export interface BlogMessages {
	allPosts: string;
	published: string;
	updated: string;
	postTags: string;
	tableOfContents: string;
	sectionLink: string;
	source: string;
	note: string;
	warning: string;
	recording: string;
	recordingFailed: string;
	openRecording: string;
	openRecordingFile: string;
	translations: string;
	olderPost: string;
	newerPost: string;
	adjacentPosts: string;
	relatedPosts: string;
	series: (name: string) => string;
	readingTime: (minutes: number) => string;
}

const en: BlogMessages = {
	allPosts: "All posts",
	published: "Published",
	updated: "Updated",
	postTags: "Post tags",
	tableOfContents: "On this page",
	sectionLink: "Link to section",
	source: "Source",
	note: "Note",
	warning: "Warning",
	recording: "Terminal recording",
	recordingFailed: "The player did not load",
	openRecording: "Open the recording in the player",
	openRecordingFile: "Open the recording file",
	translations: "Read in another language",
	olderPost: "Older post",
	newerPost: "Newer post",
	adjacentPosts: "Older and newer posts",
	relatedPosts: "Related posts",
	series: (name) => `Series: ${name}`,
	readingTime: (minutes) => `${minutes} min read`,
};

const ru: BlogMessages = {
	allPosts: "Все посты",
	published: "Опубликовано",
	updated: "Обновлено",
	postTags: "Теги поста",
	tableOfContents: "Содержание",
	sectionLink: "Ссылка на раздел",
	source: "Источник",
	note: "Примечание",
	warning: "Предупреждение",
	recording: "Терминальная запись",
	recordingFailed: "Плеер не загрузился",
	openRecording: "Открыть запись в плеере",
	openRecordingFile: "Открыть запись напрямую",
	translations: "Читать на другом языке",
	olderPost: "Предыдущий пост",
	newerPost: "Следующий пост",
	adjacentPosts: "Соседние посты",
	relatedPosts: "Похожие посты",
	series: (name) => `Серия: ${name}`,
	readingTime: (minutes) => `${minutes} мин чтения`,
};

export function blogMessages(lang: string): BlogMessages {
	return lang.toLowerCase().split("-")[0] === "ru" ? ru : en;
}
