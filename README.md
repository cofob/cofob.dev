# cofob.dev

My personal website, built with SvelteKit.

## License

Original cofob.dev source code and website content owned by cofob are covered by the reusable custom [cofob.dev License](LICENSE), whose canonical public copy is available at [cofob.dev/license](https://cofob.dev/license/). It permits attributed non-commercial use, modification, and sharing, and expressly prohibits AI or machine-learning training, evaluation, and model improvement. Third-party materials, dependencies, and vendored software retain their own terms.

## Development

Node.js 24.11 or newer is required.

The site uses `@cofob2/design-system-css` and `@cofob2/design-system-svelte` from the public npm registry as its only presentation layer. No registry credentials are required:

```sh
npm ci
npm run dev
```

Run the core validation suite with `npm test`. It performs Svelte type checking, formatting and lint checks, unit tests, Chromium accessibility checks at mobile and desktop widths, builds the static site, and smoke-tests pages, endpoints, status codes, content types, and cache headers. Install the accessibility-test browser once with `npx playwright install chromium`. `npm run test:cloudflare` checks the static site in the local Workers Static Assets runtime.

`npm run check:styles` enforces the DS-only boundary: Tailwind dependencies and utilities, local PostCSS, `@apply`, `@reference`, and authored component style blocks are rejected.

`npm run test:visual` compares intentional light/dark home-page snapshots at the configured desktop and mobile widths.

## Blog authoring

Blog posts live in `src/lib/blog/posts/` as MDsveX-flavoured Markdown. Create one with `npm run new:post -- <slug> --title "Title" --lang ru`, or a translation with `--translation-of <slug>`. A post is public only when `draft` is `false` and its `published` timestamp has passed at build time; scheduled posts therefore appear on the next deployment.

Set `tags` to a unique list of up to 12 short labels. Tags appear on post cards and article pages, are included in feeds and structured data, and have pages with feeds at `/blog/tags/<tag>/`. The blog paginates SSR results in groups of 10. The archive is at `/blog/archive/`. The search index with the text of all posts is prerendered to `/blog/search.json`, but the browser only downloads it after the reader enters a search query.

Set the optional `updated` field to a timezone-qualified ISO timestamp when a published article changes. It must not be earlier than `published`. The article, post cards, Open Graph metadata, JSON-LD, sitemap, RSS, and Atom feeds expose the modification date, while the blog and home page remain ordered by the original publication date.

Put local media in `static/blog/<post-slug>/` and reference it from Markdown with a relative URL. Displayed JPEG, PNG, WebP, AVIF, and GIF images are automatically converted to responsive WebP variants up to 1440 pixels wide; SVG remains SVG. The generated markup includes intrinsic dimensions and mobile-friendly `srcset` data. Original raster files are published only when explicitly linked as downloads. Video, audio, terminal recordings, PDFs, and other linked post-local attachments are copied into the deployment with content-hashed names.

Stickers come from the components of `@cofob2/design-system-stickers`.

An image `name.dark.webp` next to `name.webp` replaces it in the dark theme. `coverDark` does the same for a cover.

Every Markdown image needs meaningful alternative text, for example `![Terminal showing a successful build](build.png)`. The build rejects missing files, remote image sources, and empty Markdown alternatives. A `cover` requires `coverAlt`. Use local `socialImage` and `socialImageAlt` fields as a pair to override the automatically generated 1200×630 social card; the override is normalized to PNG.

Optional `aliases` redirect earlier slugs, `translationKey` connects translations of one post, and `series` with `seriesOrder` groups posts. The build rejects conflicts between posts and broken links inside the blog.

Set the optional `comments` field to a public Mastodon status URL or Pleroma/Akkoma `/notice/` URL to use its replies as blog comments. Readers can load replies directly in the browser or open the original thread.

Posts may import Svelte components, but components must support server rendering and provide useful portable HTML because RSS and Atom contain the complete article. Blog components can use the portable blog render context to emit a simpler feed representation while preserving their normal browser UI. Portable output should use basic elements such as paragraphs, blockquotes, links, images, figures, and code blocks.

Each feed entry exposes its generated social image as feed media metadata and as the first image in the full article HTML. This prevents feed readers that infer cover art from the first image from selecting a sticker or another inline illustration.

Asciinema recordings belong beside their post in `static/blog/<post-slug>/` and are referenced with a relative `.cast` path. The asset pipeline emits a local content-hashed recording. Normal article pages keep the inline player, while feeds link to `/blog/play_asciinema/?url=...`, which accepts only those local generated paths.

## Deployment targets

- `npm run build` generates the static site in `build/`.
- `npm run build:cloudflare` runs the same build. `wrangler.jsonc` serves the files through Workers Static Assets.
- `npm run deploy:cloudflare` builds and deploys with Wrangler.

Every generated site and blog asset ships in the build. Media from `@cofob2/design-system-stickers` loads from `https://sticks.cfb.wtf`.

The Nix flake packages the static files. GitHub Releases provides `cofob.dev-VERSION.tar.gz` and `SHA256SUMS` for nginx. See [self-hosting](docs/self-hosting.md) for the ingress configuration.

### Container image

The release workflow publishes the same site to `ghcr.io/cofob/cofob.dev` for amd64 and arm64. The image serves HTTP on port 8080 as UID and GID 10001. TLS can terminate at the ingress.

```sh
docker run --rm -p 127.0.0.1:8080:8080 ghcr.io/cofob/cofob.dev:latest
```

### Make a release

1. Use `0.1.0` for the first release. For later releases, update `package.json` and `package-lock.json` together with `npm version patch --no-git-tag-version` and commit the version bump.
2. Push the commit and a tag that matches the version, such as `v0.1.1`. For a release candidate use `v0.1.1-rc.1` with `0.1.1` in `package.json`.
3. The release workflow reruns CI, publishes the image, and attaches the tested archive, checksums, and provenance to the tag. A manual CI run provides a test archive without a release.

## TypeScript compatibility

TypeScript 6.0.3 is intentionally pinned because typescript-eslint 8 supports only versions below 6.1. SvelteKit 3 already accepts TypeScript 7, which will be adopted once typescript-eslint supports it.
