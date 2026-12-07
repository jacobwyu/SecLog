import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const read = (p) => readFileSync(join(dist, p), 'utf8');

const checks = [];
const check = (name, condition, extra = '') => checks.push({ name, ok: !!condition, extra });

const index = read('index.html');
check('首页标题', index.includes('Table of Contents'));
check('首页文章卡片', index.includes('SQL 注入：从判断注入点到时间盲注'));
check('首页 Latest', index.includes('Latest'));
check('首页搜索索引', index.includes('search.json'));

const post = read('posts/sql-injection-from-error-to-blind/index.html');
check('文章标题', post.includes('post-title'));
check('文章目录框', post.includes('contents-box') && post.includes('Contents'));
check('JSON-LD', post.includes('BlogPosting'));
check('代码高亮', post.includes('astro-code'));
const ids = [...post.matchAll(/<h[23][^>]*id="([^"]+)"/g)].map((m) => m[1]);
check('标题有 id', ids.length >= 4, ids.join(' | '));
check('中文锚点', ids.some((id) => /[\u4e00-\u9fa5]/.test(id)), ids[0] ?? '');

const tags = read('index.html');
check('已移除标签入口', !tags.includes('/tags/'));
check('已移除关于入口', !tags.includes('/about/'));

const rss = read('rss.xml');
check('RSS 有文章', (rss.match(/<item>/g) ?? []).length === 3);
check('RSS 绝对链接', rss.includes('https://seclog.example.com/posts/'));

const search = JSON.parse(read('search.json'));
check('搜索索引条目', search.length === 3 && search[0].url.startsWith('/posts/'));

const sitemap = read('sitemap-0.xml');
check('sitemap 收录文章', sitemap.includes('/posts/xss-three-paths/'));

const robots = read('robots.txt');
check('robots 指向 sitemap', robots.includes('Sitemap: https://seclog.example.com/sitemap-index.xml'));

const notFound = read('404.html');
check('404 页面', notFound.includes('File Not Found'));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const broken = [];
for (const file of walk(dist).filter((file) => file.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    let target = match[1];
    if (target === '/') target = '/index.html';
    else if (target.endsWith('/')) target = `${target}index.html`;
    if (!existsSync(join(dist, decodeURIComponent(target)))) {
      broken.push(`${relative(dist, file)} -> ${match[1]}`);
    }
  }
}
check('内部链接完整', broken.length === 0, broken.slice(0, 6).join(' ; '));

for (const { name, ok, extra } of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? `  -> ${extra}` : ''}`);
}

const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} passed`);
if (failed.length) process.exitCode = 1;
