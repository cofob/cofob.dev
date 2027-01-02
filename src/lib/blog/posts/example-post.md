---
title: Example blog post
description: A private authoring template for a new cofob.dev blog post.
published: 2026-07-10T12:00:00+02:00
# updated: 2026-07-11T09:30:00+02:00
lang: en
tags: [example, svelte]
draft: true
# cover: cover.png
# coverAlt: A concise description of the cover image
# coverDark: cover-dark.png
# socialImage: social.png
# socialImageAlt: A concise description of the social card
comments: https://social.example/@cofob/123456
---

This file is an unpublished authoring template. Copy it to a lower-kebab-case filename, update the metadata, and set `draft` to `false` when it is ready.

## A section heading

Article bodies begin at heading level two because the article layout supplies the page title.

```ts
const supportsMdsvex = true;
```

Place an image at `static/blog/<slug>/image.webp`, then reference it with meaningful alternative text:

```md
![A concise description of the image](image.webp)
```

An image can change with the theme. Put `diagram.dark.webp` next to `diagram.webp`; the Markdown stays the same:

![Diagram of the blog build](diagram.webp)
