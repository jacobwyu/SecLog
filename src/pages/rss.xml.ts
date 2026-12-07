import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '../../site.config';
import { getPosts, postPath } from '../utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPosts();

  return rss({
    title: site.title,
    description: site.description,
    site: context.site ?? site.url,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.date,
      description: post.data.description,
      link: postPath(post),
      categories: post.data.tags,
    })),
    customData: `<language>${site.lang}</language>`,
  });
}
