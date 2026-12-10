import fs from 'node:fs';
import path from 'node:path';

const articlesDir = path.resolve('src/content/articles');
const distDir = fs.existsSync(path.resolve('dist-prod'))
  ? path.resolve('dist-prod')
  : fs.existsSync(path.resolve('dist'))
    ? path.resolve('dist')
    : null;

const FORBIDDEN_PHRASES = [
  '未核实',
  '未测试',
  '商业指定顺序',
  '非实测排名',
  '本站尚未独立实测',
  '尚未实测',
  '规则待核实',
  '榜单顺序为商业合作排序',
  '一级专题',
  '二级专题',
  '关键词矩阵',
  'SEO支柱',
  '资料待补充',
  '分口径核对',
  '同屏核对',
];

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walkFiles(full) : /\.(md|mdx)$/.test(e.name) ? [full] : [];
  });
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const fm = match[1];
  const body = match[2];
  const getVal = (key) => {
    const m = fm.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    return m ? m[1].trim().replace(/^['"]|['"]$/g, '') : '';
  };
  return {
    meta: {
      title: getVal('title'),
      category: getVal('category'),
      permalink: getVal('permalink'),
      status: getVal('status') || 'ready',
      targetMinChars: Number(getVal('targetMinChars')) || 1200,
    },
    body,
  };
}

function countEffectiveChineseChars(text) {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const matches = cleaned.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

function getRenderedProseChars(permalink) {
  if (!distDir || !permalink) return null;
  const rel = permalink.replace(/^\/|\/$/g, '');
  const htmlPath = path.join(distDir, rel, 'index.html');
  if (!fs.existsSync(htmlPath)) return null;
  const html = fs.readFileSync(htmlPath, 'utf8');
  const m = html.match(/<div class="prose[^"]*" data-article-prose[^>]*>([\s\S]*?)<\/div>\s*(?:<section class="article-faq"|<section class="article-related"|<\/div>\s*<aside)/);
  if (!m) return null;
  return countEffectiveChineseChars(m[1]);
}

const files = walkFiles(articlesDir);
const rows = [];

for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const sourceChars = countEffectiveChineseChars(body);
  const renderedChars = getRenderedProseChars(meta.permalink);
  const effectiveChars = renderedChars !== null ? renderedChars : sourceChars;
  const forbiddenHits = FORBIDDEN_PHRASES.filter((p) => raw.includes(p));
  const pass =
    meta.status === 'ready' &&
    sourceChars >= meta.targetMinChars &&
    (renderedChars === null || renderedChars >= meta.targetMinChars) &&
    forbiddenHits.length === 0;

  rows.push({
    file: path.relative(articlesDir, file).replace(/\\/g, '/'),
    title: meta.title,
    category: meta.category,
    permalink: meta.permalink,
    status: meta.status,
    targetMinChars: meta.targetMinChars,
    sourceChars,
    renderedChars,
    forbiddenHits,
    pass,
  });
}

const byCategory = {};
for (const r of rows) {
  if (!byCategory[r.category]) byCategory[r.category] = [];
  byCategory[r.category].push(r);
}

console.log(`\n=== Content Quality Audit (${rows.length} articles) ===\n`);
for (const [cat, items] of Object.entries(byCategory)) {
  const counts = items.map((i) => i.sourceChars);
  const min = Math.min(...counts);
  const max = Math.max(...counts);
  const avg = Math.round(counts.reduce((a, b) => a + b, 0) / counts.length);
  const passed = items.filter((i) => i.pass).length;
  console.log(
    `[${cat}] count=${items.length} pass=${passed}/${items.length} | sourceChars min=${min} avg=${avg} max=${max}`
  );
  for (const i of items) {
    if (!i.pass) {
      console.log(
        `  FAIL: ${i.permalink} source=${i.sourceChars} rendered=${i.renderedChars} target=${i.targetMinChars} forbidden=${i.forbiddenHits.join(',')}`
      );
    }
  }
}

const totalPassed = rows.filter((r) => r.pass).length;
console.log(`\nTOTAL PASS: ${totalPassed}/${rows.length}\n`);

fs.mkdirSync(path.resolve('_internal'), { recursive: true });
fs.writeFileSync(
  path.resolve('_internal/CONTENT-AUDIT-REPORT.json'),
  JSON.stringify({ total: rows.length, passed: totalPassed, rows }, null, 2)
);

if (rows.length === 0 || totalPassed < rows.length) {
  process.exitCode = 1;
}
