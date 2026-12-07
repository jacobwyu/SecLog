/**
 * 站点配置：改这里就能改掉全站的标题、作者、域名和导航。
 * 部署前务必把 url 改成你自己的域名（影响 sitemap、分享卡片、规范链接等）。
 */
export const site = {
  /** 站点名，显示在浏览器标题、页头和页脚 */
  title: 'SecLog',
  /** 站点副标题 / Slogan */
  tagline: "jacob's security blog",
  /** 站点描述，用于 SEO 与分享卡片 */
  description: 'all about web security',
  /** 作者信息 */
  author: {
    name: 'Jacob',
    bio: 'Web 安全研究者，关注注入、越权、SSRF 与业务逻辑漏洞。',
  },
  /** 正式域名，部署前替换；结尾不要带斜杠 */
  url: 'https://jacobwyu.github.io',
  /** 部署在子路径时改成 '/blog' 这样的值，根域名保持 '/' */
  base: '/SecLog',
  /** 语言 */
  lang: 'zh-CN',
  /** 建站年份，用于页脚版权区间 */
  startYear: 2026,
  /** 导航 */
  nav: [
    { label: 'Articles', href: '/' },
    { label: 'Archive', href: '/archive/' },
  ],
  /** 文章底部版权声明 */
  license: 'CC BY-NC-SA 4.0',
} as const;

export type Site = typeof site;
