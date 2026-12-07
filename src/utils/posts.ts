import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

const BASE = import.meta.env.BASE_URL;

/** 拼接站内链接，兼容部署在子路径（site.config.ts 里的 base）的情况 */
export function withBase(path: string): string {
  if (/^([a-z]+:)?\/\//i.test(path) || path.startsWith('mailto:')) return path;
  const base = BASE.endsWith('/') ? BASE.slice(0, -1) : BASE;
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

/** 文章详情页地址 */
export function postPath(post: Post): string {
  return withBase(`/posts/${post.id}/`);
}

/** 是否可以在当前环境展示（草稿只在 dev 模式可见） */
export function isVisible(post: Post): boolean {
  return !post.data.draft || import.meta.env.DEV;
}

/** 取全部文章，按日期倒序 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', isVisible);
  return posts.sort((a, b) => {
    const diff = b.data.date.getTime() - a.data.date.getTime();
    return diff !== 0 ? diff : a.data.title.localeCompare(b.data.title, 'zh-CN');
  });
}

/** 按年份分组：2026 -> [post, ...] */
export function groupByYear(posts: Post[]): { year: number; posts: Post[] }[] {
  const map = new Map<number, Post[]>();
  for (const post of posts) {
    const year = post.data.date.getFullYear();
    const list = map.get(year) ?? [];
    list.push(post);
    map.set(year, list);
  }
  return [...map.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, list]) => ({ year, posts: list }));
}

/** 中英混排的字数统计 + 预计阅读时长 */
export function readingStats(body = ''): { words: number; minutes: number } {
  const text = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!?\[[^\]]*\]\([^)]*\)/g, ' ');
  const han = text.match(/[\u4e00-\u9fa5]/g)?.length ?? 0;
  const latin = text.match(/[A-Za-z0-9]+/g)?.length ?? 0;
  const words = han + latin;
  return { words, minutes: Math.max(1, Math.round(han / 400 + latin / 220)) };
}

/** 格式化为 2026-11-28 这种稳定的日期字符串 */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}
