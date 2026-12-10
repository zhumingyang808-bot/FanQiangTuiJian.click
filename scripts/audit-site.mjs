import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const distProd = path.resolve('dist-prod');
const distPreview = path.resolve('dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.pf_meta': 'application/octet-stream',
};

function startStaticServer(rootDir, port) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(rootDir, urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        const notFoundPath = path.join(rootDir, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath) : '404 Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

function walkHtml(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walkHtml(full));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const server = await startStaticServer(distProd, 4399);
const base = 'http://127.0.0.1:4399';
const failures = [];

try {
  // 1. Check robots.txt
  const robotsRes = await fetch(`${base}/robots.txt`);
  const robotsTxt = await robotsRes.text();
  if (robotsRes.status !== 200 || !robotsTxt.includes('Sitemap: https://fanqiangtuijian.click/sitemap-index.xml')) {
    failures.push(`robots.txt invalid: status=${robotsRes.status}`);
  }

  // 2. Check rss.xml
  const rssRes = await fetch(`${base}/rss.xml`);
  const rssTxt = await rssRes.text();
  if (rssRes.status !== 200 || !rssTxt.includes('<rss') || !rssTxt.includes('<item>')) {
    failures.push(`rss.xml invalid: status=${rssRes.status}`);
  }

  // 3. Check 404
  const nfRes = await fetch(`${base}/non-existent-route-check-404/`);
  if (nfRes.status !== 404) {
    failures.push(`404 check failed: expected 404, got ${nfRes.status}`);
  }

  // 4. Parse sitemap-index.xml & child sitemaps
  const smIndexRes = await fetch(`${base}/sitemap-index.xml`);
  const smIndexTxt = await smIndexRes.text();
  if (smIndexRes.status !== 200 || !smIndexTxt.includes('<sitemapindex')) {
    failures.push(`sitemap-index.xml invalid: status=${smIndexRes.status}`);
  }
  const childLocs = [...smIndexTxt.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const sitemapUrls = new Set();
  for (const childUrl of childLocs) {
    const pathname = new URL(childUrl).pathname;
    const childRes = await fetch(`${base}${pathname}`);
    const childTxt = await childRes.text();
    if (childRes.status !== 200 || !childTxt.includes('<urlset')) {
      failures.push(`Child sitemap ${pathname} invalid: status=${childRes.status}`);
      continue;
    }
    for (const m of childTxt.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      sitemapUrls.add(new URL(m[1]).pathname);
    }
  }

  // 5. Bidirectional diff between indexable HTML files and sitemap URLs
  const htmlFiles = walkHtml(distProd);
  const indexablePaths = new Set();
  let brokenLinks = 0;

  for (const file of htmlFiles) {
    const rel = '/' + path.relative(distProd, file).replace(/\\/g, '/');
    const urlPath = rel === '/index.html' ? '/' : rel.replace(/\/index\.html$/, '/');
    const html = fs.readFileSync(file, 'utf8');
    const hasNoindex = /<meta\s+name="robots"\s+content="noindex/i.test(html);
    if (!rel.endsWith('/404.html') && !hasNoindex) {
      indexablePaths.add(urlPath);
    }

    // Check internal links
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
      const target = m[1];
      if (target.startsWith('/_astro/') || target.startsWith('/pagefind/') || /\.(svg|png|jpg|webp|xml|txt)$/.test(target)) {
        const assetPath = path.join(distProd, target);
        if (!fs.existsSync(assetPath)) {
          failures.push(`Missing static asset ${target} linked from ${urlPath}`);
          brokenLinks++;
        }
        continue;
      }
      const htmlTarget = target === '/' ? path.join(distProd, 'index.html') : path.join(distProd, target, 'index.html');
      if (!fs.existsSync(htmlTarget)) {
        failures.push(`Broken internal link ${target} in ${urlPath}`);
        brokenLinks++;
      }
    }
  }

  const inSitemapNotIndexable = [...sitemapUrls].filter((u) => !indexablePaths.has(u));
  const indexableNotInSitemap = [...indexablePaths].filter((u) => !sitemapUrls.has(u));
  if (inSitemapNotIndexable.length > 0 || indexableNotInSitemap.length > 0) {
    failures.push(
      `Sitemap bidirectional diff != 0: extraInSitemap=${JSON.stringify(inSitemapNotIndexable)}, missingFromSitemap=${JSON.stringify(indexableNotInSitemap)}`
    );
  }

  // 6. Verify preview build (dist/) has noindex
  if (fs.existsSync(path.join(distPreview, 'index.html'))) {
    const previewHtml = fs.readFileSync(path.join(distPreview, 'index.html'), 'utf8');
    if (!/<meta\s+name="robots"\s+content="noindex,\s*nofollow"/i.test(previewHtml)) {
      failures.push('Preview dist/index.html is missing noindex, nofollow!');
    }
  }

  // 7. Verify Pagefind assets exist
  if (!fs.existsSync(path.join(distProd, 'pagefind/pagefind.js'))) {
    failures.push('Missing dist-prod/pagefind/pagefind.js');
  }

  console.log(`\n=== Site Engineering Audit ===`);
  console.log(`Total HTML pages (dist-prod): ${htmlFiles.length}`);
  console.log(`Indexable pages: ${indexablePaths.size}`);
  console.log(`Sitemap URLs: ${sitemapUrls.size}`);
  console.log(`Bidirectional diff: ${inSitemapNotIndexable.length + indexableNotInSitemap.length}`);
  console.log(`Broken internal links: ${brokenLinks}`);
  console.log(`Failures: ${failures.length}`);
  if (failures.length > 0) {
    console.error(failures.join('\n'));
    process.exitCode = 1;
  }
} finally {
  server.close();
}
