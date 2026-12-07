import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './site.config';

/**
 * 给 Markdown 里的绝对图片路径补上 base。
 * 这样文章里可以写 ![截图](/images/sqli-1.png)，
 * 部署在 /SecLog 子路径下也能正确加载。
 */
function rehypeBaseImages() {
  const base = site.base === '/' ? '' : site.base.replace(/\/$/, '');

  return (tree) => {
    const walk = (node) => {
      if (node.type === 'element' && node.tagName === 'img') {
        const src = node.properties?.src;
        if (typeof src === 'string' && src.startsWith('/') && !src.startsWith('//')) {
          node.properties.src = `${base}${src}`;
        }
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export default defineConfig({
  site: site.url,
  base: site.base,
  trailingSlash: 'ignore',
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
    },
    rehypePlugins: [rehypeBaseImages],
  },
});
