# Self-hosting cofob.dev

Build with `npm ci && npm run build`, or download `cofob.dev-VERSION.tar.gz` and `SHA256SUMS` from a tagged release. The package job also publishes a test archive on a manual CI run. The same `site/` files work on Debian 13 nginx and Cloudflare Workers Static Assets. Node is needed at build time.

## Settings

| Setting                            | Where      | Default or purpose                                                                       |
| ---------------------------------- | ---------- | ---------------------------------------------------------------------------------------- |
| `VITE_DOMAIN`                      | Build      | `cofob.dev`. Sets the HTTPS origin for canonical URLs, hreflang, feeds, and the sitemap. |
| `VITE_ANALYTICS`                   | Build      | Empty by default. Optional trusted analytics markup added to HTML. Treat it as public.   |
| `root`                             | nginx      | `/var/www/cofob.dev/current`, a symlink to the release's `site/`.                        |
| `listen` and TLS certificate paths | nginx      | Ports 80 and 443, with a certificate for `cofob.dev`.                                    |
| `GITHUB_TOKEN`                     | Release CI | GitHub supplies separate job tokens for the image, release, and provenance.              |

Install Debian's `nginx` and `libnginx-mod-http-brotli-static` packages. Install `deploy/nginx.conf` in the nginx `http` context and the two `cofob-dev-*.conf` files under `/etc/nginx/`. The sample redirects HTTP to HTTPS, uses a shared error page, and serves the `.br` or `.gz` variant according to the browser's `Accept-Encoding`. Use `nginx -t` before reloading. The Brotli package must be loaded at nginx startup. A shared ingress needs filesystem access to `site/`.

## Cutover

1. Run `sha256sum --check SHA256SUMS` beside the archive and extract `cofob.dev-VERSION.tar.gz` into a versioned release directory with `tar --same-permissions -xzf`. Point `current` to its `site/` and check that nginx can read the entire tree.
2. Install the nginx files and certificate. Test with `nginx -t`, reload, then use a local DNS override or `curl --resolve` to check `/healthz`, `/blog/`, a translated post, `/rss.xml`, `/pgp`, and a missing URL. `/healthz` returns `ok` from the static release.
3. Keep the Cloudflare deployment available for rollback. Detach the `cofob.dev` Worker custom domain and set the apex DNS record to the nginx ingress. Check HTTPS, compression, redirects, and the feed URLs after DNS propagates.
4. Check any Cloudflare dashboard-level analytics or proxy rules for the removed Worker hostname. Preserve a required analytics snippet in the build with `VITE_ANALYTICS`. Workers Builds may keep its `DEPLOY_TARGET=cloudflare` setting and existing build command.

The site has no database, uploads, webhooks, OIDC configuration, or runtime secrets. `site-assets.cofob.dev` and `sticks.cfb.wtf` are separate R2 custom domains. The current build references `sticks.cfb.wtf` for sticker images. Local media variants are built with Sharp. The site source has no Cloudflare image resizing or `/cdn-cgi/` dependency. Comments load on demand from the original Fediverse server.

The site publishes `/blog/page/2/` and other list pages when the post count requires them. Use `/blog/lang/ru/` for the Russian list and `/blog/tags/project/lang/ru/` for an example translated tag list. Old list queries are translated in the browser. The recording player also reads its `url` parameter in the browser.

Cloudflare limits the generated configuration to 100 header rules and 2,000 exact redirects. The build checks both limits before publishing. Workers Static Assets uses the requested path when applying `_headers`, including on a missing asset. nginx uses `no-store` for 404 responses.

## Rollback

For an nginx release rollback, point `current` to the previous `site/`, restore its nginx config if needed, and run `nginx -t` before reloading. Reload on every switch so nginx picks up the generated redirects for that release. To move back to Cloudflare, restore the Worker custom domain and its DNS routing.
