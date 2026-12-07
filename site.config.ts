/**
 * 站点配置：改这里就能改掉全站的标题、作者、域名、导航和社交链接。
 * 部署前务必把 url 改成你自己的域名（影响 RSS、sitemap、分享卡片等）。
 */
export const site = {
  /** 站点名，显示在浏览器标题、页头和页脚 */
  title: 'SecLog',
  /** 站点副标题 / Slogan */
  tagline: '一个 Web 安全研究者的笔记与复盘',
  /** 站点描述，用于 SEO 与 RSS */
  description:
    'Web 安全学习笔记：漏洞原理、复现过程、代码审计与防御思路。记录每一次从现象到根因的推演。',
  /** 作者信息 */
  author: {
    name: 'Jacob',
    bio: 'Web 安全研究者，关注注入、越权、SSRF 与业务逻辑漏洞。',
  },
  /** 正式域名，部署前替换；结尾不要带斜杠 */
  url: 'https://seclog.example.com',
  /** 部署在子路径时改成 '/blog' 这样的值，根域名保持 '/' */
  base: '/',
  /** 语言 */
  lang: 'zh-CN',
  /** 建站年份，用于页脚版权区间 */
  startYear: 2026,
  /** 首页展示的方向标签 */
  focus: ['Web 渗透', '代码审计', '漏洞复现', '防御建设'],
  /** 导航 */
  nav: [
    { label: '文章', href: '/' },
    { label: '归档', href: '/archive/' },
    { label: '标签', href: '/tags/' },
    { label: '关于', href: '/about/' },
  ],
  /** 社交链接，不需要的删掉即可 */
  socials: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'RSS', href: '/rss.xml' },
  ],
  /** 文章底部版权声明 */
  license: 'CC BY-NC-SA 4.0',
} as const;

export type Site = typeof site;
