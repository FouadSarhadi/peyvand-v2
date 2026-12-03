import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const TEXT_TYPES = new Set(['text/html', 'text/css', 'application/javascript', 'application/json', 'image/svg+xml', 'text/plain', 'application/xml']);
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.htaccess': 'text/plain; charset=utf-8', '.example': 'text/plain; charset=utf-8',
};

function parentDocument(moduleFile) {
  return `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Peyvand iframe staging</title><style>
  *{box-sizing:border-box}body{margin:0;min-height:100vh;background:#dceef5;color:#17324d;font-family:Vazirmatn,Tahoma,sans-serif}.site-intro{padding:24px;text-align:center}.site-intro p{margin:0}.widget-frame{display:block;width:900px;max-width:100%;height:760px;margin:0 auto;border:0;background:transparent;transition:none}.widget-frame.parent-full{position:fixed;inset:0;width:100vw;max-width:none;height:100vh;z-index:2147483000;background:transparent}
  </style></head><body><div class="site-intro"><p>پس‌زمینه والد آزمایشی — باید در حالت تمام‌صفحه نیز دیده شود</p></div><iframe id="widget" class="widget-frame" src="/${moduleFile}" title="Peyvand widget"></iframe><script>
  (()=>{const iframe=document.getElementById('widget');window.addEventListener('message',event=>{if(event.source!==iframe.contentWindow||!event.data||event.data.type!=='peyvand-fs')return;const full=event.data.action==='enter';iframe.classList.toggle('parent-full',full);iframe.dataset.full=String(full);iframe.contentWindow.postMessage({type:'peyvand-fs-sync',full},'*');});})();
  </script></body></html>`;
}

export function createPreviewServer() {
  return http.createServer((request, response) => {
    const baseUrl = new URL(request.url || '/', 'http://localhost');
    if (baseUrl.pathname === '/') {
      response.writeHead(302, { Location: '/index.html' });
      response.end();
      return;
    }
    if (baseUrl.pathname === '/__parent__') {
      const requested = baseUrl.searchParams.get('module') || 'workflow';
      const manifest = JSON.parse(fs.readFileSync(path.join(DIST, 'manifest.json'), 'utf8'));
      const moduleFile = manifest.entries[requested]?.stable || (/^peyvand-[a-z0-9-]+\.html$/.test(requested) ? requested : `modules/${requested}.html`);
      if (moduleFile.includes('..') || !moduleFile.endsWith('.html') || !fs.existsSync(path.join(DIST, moduleFile))) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Unknown module');
        return;
      }
      const body = Buffer.from(parentDocument(moduleFile));
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Content-Length': body.length, 'Cache-Control': 'no-store' });
      request.method === 'HEAD' ? response.end() : response.end(body);
      return;
    }

    let pathname;
    try { pathname = decodeURIComponent(baseUrl.pathname); } catch {
      response.writeHead(400); response.end(); return;
    }
    if (pathname.includes('\0') || pathname.includes('\\')) {
      response.writeHead(400); response.end(); return;
    }
    const file = path.resolve(DIST, '.' + pathname);
    if (file !== DIST && !file.startsWith(DIST + path.sep)) {
      response.writeHead(403); response.end(); return;
    }
    if (!fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const raw = fs.readFileSync(file);
    const stat = fs.statSync(file);
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const etag = '"' + crypto.createHash('sha256').update(raw).digest('hex') + '"';
    const immutable = pathname.startsWith('/assets/');
    const cacheControl = immutable ? 'public, max-age=31536000, immutable' : 'no-cache';
    const headers = {
      'Content-Type': type,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
      ETag: etag,
      'Last-Modified': stat.mtime.toUTCString(),
    };
    if (TEXT_TYPES.has(type.split(';')[0])) headers.Vary = 'Accept-Encoding';

    if (request.headers['if-none-match'] === etag) {
      response.writeHead(304, headers);
      response.end();
      return;
    }
    const modifiedSince = request.headers['if-modified-since'];
    if (!request.headers['if-none-match'] && modifiedSince && stat.mtime <= new Date(modifiedSince)) {
      response.writeHead(304, headers);
      response.end();
      return;
    }

    let body = raw;
    const accept = request.headers['accept-encoding'] || '';
    if (TEXT_TYPES.has(type.split(';')[0]) && request.method !== 'HEAD') {
      if (/\bbr\b/i.test(accept)) {
        body = zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } });
        headers['Content-Encoding'] = 'br';
      } else if (/\bgzip\b/i.test(accept)) {
        body = zlib.gzipSync(raw, { level: 9 });
        headers['Content-Encoding'] = 'gzip';
      }
    }
    headers['Content-Length'] = body.length;
    response.writeHead(200, headers);
    request.method === 'HEAD' ? response.end() : response.end(body);
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT || 4173);
  const server = createPreviewServer();
  server.listen(port, '127.0.0.1', () => console.log(`Peyvand staging: http://127.0.0.1:${port}/`));
  const close = () => server.close(() => process.exit(0));
  process.on('SIGINT', close);
  process.on('SIGTERM', close);
}
