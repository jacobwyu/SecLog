import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = 'dist';
const read = (p) => readFileSync(join(dist, p), 'utf8');

const checks = [];
const check = (name, condition, extra = '') => checks.push({ name, ok: !!condition, extra });

const sourcePosts = existsSync('src/content/posts')
  ? readdirSync('src/content/posts').filter((file) => file.endsWith('.md')).sort()
  : [];

const search = JSON.parse(read('search.json'));
const index = read('index.html');

check('首页标题', index.includes('Table of Contents'));
check('首页 Latest', index.includes('Latest'));
check('搜索索引条目', search.length === sourcePosts.length, `${search.length} 条 / ${sourcePosts.length} 篇`);
check('已移除标签入口', !index.includes('/tags/'));
check('已移除关于入口', !index.includes('/about/'));
check('已移除 RSS', !existsSync(join(dist, 'rss.xml')));

const archive = read('archive/index.html');
check('删除文章后归档不报错', sourcePosts.length > 0 || archive.includes('还没有文章'));

if (sourcePosts.length > 0) {
  const slug = sourcePosts[0].replace(/\.md$/, '');
  const postFile = `posts/${slug}/index.html`;

  if (!existsSync(join(dist, postFile))) {
    check('文章页已生成', false, postFile);
  } else {
    const post = read(postFile);

    check('文章页已生成', true);
    check('文章标题', post.includes('post-title'));
    check('文章目录框', post.includes('contents-box') && post.includes('Contents'));
    check('JSON-LD', post.includes('BlogPosting'));
    check('代码高亮', post.includes('astro-code'));

    const ids = [...post.matchAll(/<h[23][^>]*id="([^"]+)"/g)].map((match) => match[1]);
    check('标题有 id', ids.length >= 2, ids.join(' | '));
    check('中文锚点', ids.some((id) => /[\u4e00-\u9fa5]/.test(id)), ids[0] ?? '');

    const entry = search.find((item) => item.url.includes(`/posts/${slug}/`));
    check('首页显示最新文章', !entry || index.includes(entry.title));
    check('sitemap 收录文章', read('sitemap-0.xml').includes(`/posts/${slug}/`));
  }
} else {
  check('空状态提示', index.includes('还没有文章'));
}

const robots = read('robots.txt');
check('robots 指向 sitemap', robots.includes('/sitemap-index.xml'));

const notFound = read('404.html');
check('404 页面', notFound.includes('File Not Found'));

// 项目站点部署在 /SecLog 下，检查内部链接时先把 base 去掉
const config = readFileSync('site.config.ts', 'utf8');
const base = (config.match(/base:\s*'([^']*)'/) ?? [])[1] ?? '/';
const stripBase = (url) => (base !== '/' && url.startsWith(base) ? url.slice(base.length) || '/' : url);

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const broken = [];
for (const file of walk(dist).filter((item) => item.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    let target = stripBase(match[1]);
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

const failed = checks.filter((item) => !item.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} passed`);
if (failed.length) process.exitCode = 1;
