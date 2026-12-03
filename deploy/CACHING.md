# Compression, caching, and asset deployment

## 1. Gzip/Brotli applies to other homepage assets too

Compression is performed by the web server or CDN for each HTTP response. It is not something that has to be embedded into an HTML file or iframe manually.

- An inline `<style>` or `<script>` is compressed as part of the containing HTML response.
- External homepage CSS and JavaScript files are compressed in their own responses.
- An iframe HTML document is compressed like any other HTML response.
- HTML, CSS, JavaScript, JSON, XML, and SVG benefit from compression.
- WebP, AVIF, JPEG, PNG, ZIP, WOFF, and WOFF2 are already compressed or usually offer little benefit; do not spend CPU recompressing them.

Browsers advertise supported encodings with `Accept-Encoding`. The server responds with gzip or Brotli and `Content-Encoding`. Apache configuration is generated as `dist/.htaccess`; an Nginx example is generated as `dist/nginx.conf.example`. These take effect only when installed on the hosting server/CDN with the corresponding modules enabled.

## 2. Two URL/cache modes are generated

### Stable entries — simplest iframe deployment

Examples:

- `peyvand-full.html`
- `modules/workflow.html`
- `modules/form.html`

Use these when the iframe URL should remain unchanged. Their intended header is:

```http
Cache-Control: no-cache
```

This does **not** mean `no-store`. The browser may retain the response, but it revalidates before reuse. If the server’s ETag or Last-Modified value is unchanged, the server can return `304 Not Modified`, avoiding another full download.

### Content-hashed entries — maximum caching

Examples:

- `assets/peyvand-full.0123456789ab.html`
- `assets/peyvand-workflow.0123456789ab.html`
- `assets/chunks/form-project.0123456789ab.js`
- `assets/images/original-pose.0123456789ab.webp`

Their intended header is:

```http
Cache-Control: public, max-age=31536000, immutable
```

Only deploy a hashed URL with its matching content. Rebuilding after a source or image change produces a new URL; unchanged content keeps the same URL. `manifest.json` maps stable entries to their hashed copies and should itself use `Cache-Control: no-cache`.

All standalone widgets reference the same hashed guide images, so a mascot downloaded for one widget can be reused by other widgets and the full version.

## 3. Apache / WordPress hosting

Upload the contents of `dist/` to the widget’s public directory. Keep `.htaccess` files when uploading (some FTP clients hide dotfiles):

- Root `.htaccess`: compression and revalidation for stable HTML/manifest.
- `assets/.htaccess`: immutable caching for hashed HTML and images.

The rules require the relevant Apache modules (`mod_brotli` where available, `mod_deflate`, `mod_headers`, and `mod_expires`). They do not affect WordPress PHP pages outside the upload directory. To compress the whole homepage and its other assets, enable equivalent rules at the WordPress document root or server/CDN level.

## 4. Nginx hosting

Merge the relevant parts of `nginx.conf.example` into the existing `server {}` block and adjust the public `/widget/` path. Enable Brotli only if the server has a Brotli module. Reload Nginx after validating the configuration with `nginx -t`.

## 5. Duplicate assets and what to upload

The build copies only canonical `pic/*.webp` files. It does not copy `pic/New folder/`, `pic/New folder (2)/`, `useless/`, or other snapshots.

Therefore:

- Upload the **contents of `dist/`**, not the entire project directory.
- Do not upload source duplicate folders to the public website.
- Keep canonical source images in `pic/`; replacing them and rebuilding emits new hashed production assets.
- `dist/` is safe to delete and recreate with `npm run build` or `pnpm build`.

This avoids duplicate storage and prevents unused images from being requested. It does not delete any source files.

## 6. Verify production behavior

Use browser DevTools Network to confirm:

- Text responses have `Content-Encoding: br` or `gzip`.
- Stable HTML/manifest responses use `Cache-Control: no-cache` and may return `304` on repeat visits.
- Hashed HTML/images use `public, max-age=31536000, immutable`.
- No requests are made to `pic/New folder/` or `pic/New folder (2)/`.

HTTP caching, ETag/Last-Modified revalidation, and shared content-hashed assets cover the widget’s needs without a service worker. A service worker could add offline support later, but it also adds update and scope complexity and is not required for these cache benefits.

## 7. Verify locally with the staging server

Run `pnpm preview` and open `http://127.0.0.1:4173/`. The server applies the same intended behavior: Brotli preferred over gzip, `Vary: Accept-Encoding`, strong ETags, conditional `304` responses, stable `no-cache` entries, and immutable `/assets/` responses.

`pnpm test:browser` includes automated checks for Brotli, gzip, immutable assets and lazy chunks, `304 Not Modified`, on-demand loading, and hover/idle prefetch. The `/__parent__?module=workflow` route also provides a non-black parent background for iframe fullscreen verification.

This local configuration is test tooling only; it does not change production headers. Production still requires the Apache/Nginx/CDN configuration described above.
