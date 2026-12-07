import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    /** 文章标题 */
    title: z.string(),
    /** 摘要，用于列表、SEO 和 RSS */
    description: z.string(),
    /** 发布日期，格式 2026-11-28 */
    date: z.coerce.date(),
    /** 最后更新日期，可选 */
    updated: z.coerce.date().optional(),
    /** 标签，用于归档与检索 */
    tags: z.array(z.string()).default([]),
    /** 草稿：仅在本地开发时可见，不会进入构建产物 */
    draft: z.boolean().default(false),
    /** 是否置顶显示在首页 */
    featured: z.boolean().default(false),
  }),
});

export const collections = { posts };
