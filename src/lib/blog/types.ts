import type { Component } from "svelte";

export interface ResponsiveImageAsset {
	src: string;
	srcset: string;
	width: number;
	height: number;
	type: string;
	alt: string;
}

export interface SocialImageAsset {
	src: string;
	width: number;
	height: number;
	type: string;
	alt: string;
}

export interface PostMetadata {
	slug: string;
	title: string;
	description: string;
	published: string;
	updated?: string;
	lang: string;
	tags: string[];
	draft: boolean;
	cover?: ResponsiveImageAsset;
	/** Cover for the dark theme. */
	coverDark?: ResponsiveImageAsset;
	socialImage?: SocialImageAsset;
	comments?: string;
	/** Earlier slugs, from the oldest to the newest. */
	aliases: string[];
	/** Shared by all translations of one post. */
	translationKey?: string;
	series?: string;
	seriesOrder?: number;
	readingMinutes: number;
	isPublic: boolean;
}

export interface PostHeading {
	id: string;
	label: string;
	depth: number;
}

export interface PostText {
	headings: PostHeading[];
	/** The first section has no ID when text comes before the first heading. */
	sections: Array<{ id?: string; heading: string; text: string }>;
}

export type PostSummary = Omit<PostMetadata, "comments">;
export type SearchPost = Pick<
	PostSummary,
	"slug" | "title" | "description" | "published" | "updated" | "lang" | "tags" | "readingMinutes" | "translationKey"
>;
export type SearchDocument = SearchPost & Pick<PostText, "sections">;
export type PostComponent = Component;
