# SecLog · Web 安全博客

一个可以直接使用的个人安全博客：Markdown 写文章，构建成纯静态 HTML，免费托管，不需要服务器和数据库。

- **技术栈**：Astro 5 + Markdown + 原生 CSS，零前端框架
- **风格**：1990s-2000s 美式个人知识库排版——米色纸纹、Times/宋体正文、蓝色下划线链接、细横线、右侧 Latest 栏
- **已包含**：文章列表、文章详情、标签、归档、关于、404、RSS、sitemap、站内搜索、文章目录、代码复制
- **构建产物**：`dist/` 目录下的纯静态文件，可部署到任意静态托管

## 预览

![桌面端](docs/preview-desktop.png)

<p align="center">
  <img src="docs/preview-mobile.png" width="320" alt="移动端效果" />
</p>

---

## 1. 快速开始

需要 **Node.js ≥ 22**（推荐 22 / 24 LTS）：<https://nodejs.org/zh-cn>

```bash
# 安装 pnpm（只需一次）
npm install -g pnpm

# 安装依赖
pnpm install

# 启动本地开发服务器
pnpm dev
```

打开终端里提示的地址（默认 <http://localhost:4321>）就能看到站点。改文件会自动刷新。

> 不想装 pnpm 也可以直接用 npm：`npm install` 然后 `npm run dev`。
> `pnpm-workspace.yaml` 里配置了 `allowBuilds`，这是 pnpm 11 允许/拒绝依赖安装脚本的唯一位置。

## 2. 目录结构

```
mysite/
├─ site.config.ts            # 站点名、作者、域名、导航、社交链接（先改这里）
├─ astro.config.mjs          # 构建配置（一般不用动）
├─ src/
│  ├─ content/posts/         # ★ 文章目录，一个 .md 就是一篇
│  ├─ content.config.ts      # 文章 frontmatter 的字段校验
│  ├─ layouts/               # 页面骨架
│  ├─ components/            # 页头、文章条目、搜索框
│  ├─ pages/                 # 路由：首页、文章、标签、归档、关于、404
│  ├─ styles/global.css      # 全站样式与配色变量
│  └─ utils/posts.ts         # 排序、阅读时长、标签统计
├─ public/                   # 原样拷贝的静态资源（favicon、og.png、图片）
├─ scripts/
│  ├─ new-post.mjs           # 新建文章脚手架
│  ├─ check-build.mjs        # 构建产物自检
│  ├─ make-og.py             # 重新生成分享图（可选，需要 Pillow）
│  └─ make-terminal.py       # 重新生成页头终端小图（可选）
└─ dist/                     # 构建结果（git 已忽略）
```

## 3. 改成你自己的站点

打开 `site.config.ts`，至少改这几项：

```ts
export const site = {
  title: 'SecLog',                 // 站点名
  tagline: '一个 Web 安全研究者的笔记与复盘',
  description: '...',              // SEO / RSS 描述
  author: { name: '你的名字', bio: '...' },
  url: 'https://你的域名.com',      // 部署前必改，影响 RSS、sitemap、分享卡片
  base: '/',                       // 部署到子路径时改成 '/blog'
  socials: [
    { label: 'GitHub', href: 'https://github.com/你的用户名' },
    { label: 'RSS', href: '/rss.xml' },
  ],
};
```

其他个性化位置：

| 想改什么 | 改哪里 |
| --- | --- |
| 首页大标题、介绍文案 | `src/pages/index.astro` |
| 关于页 | `src/pages/about.astro` |
| 配色、字号、间距 | `src/styles/global.css` 顶部的 `:root` 变量 |
| 分享图 | 替换 `public/og.png`（1200×630） |
| 页头小图 | 替换 `public/terminal.png`（320×200） |
| 网站图标 | 替换 `public/favicon.svg` |
| 页脚版权 | `src/layouts/BaseLayout.astro` |

## 4. 写文章

### 新建

```bash
pnpm new "SQL 注入入门" sql-injection
```

会在 `src/content/posts/` 生成 `2026-12-07-sql-injection.md`，填好 frontmatter 后开始写。

也可以手动创建文件，文件名就是 URL：

```
src/content/posts/ssrf-basics.md   ->   /posts/ssrf-basics/
```

### frontmatter 字段

```yaml
---
title: "文章标题"                # 必填
description: "一句话摘要"         # 必填，用于列表、SEO、RSS
date: 2026-12-07                 # 必填，格式 YYYY-MM-DD
updated: 2026-12-10              # 可选，显示“更新于”
tags: ["SQL注入", "漏洞原理"]     # 可选
draft: true                      # 可选，草稿只在 pnpm dev 时可见
featured: true                   # 可选，列表中加 ★
---
```

> 建议：文章写完后把 `draft` 改成 `false`（或删掉这一行）再构建，否则不会出现在 `dist/` 里。

### 正文写法

就是标准 Markdown：标题、列表、表格、引用、链接、图片都支持，代码块会自动高亮并带复制按钮。

````markdown
## 二级标题会出现在右侧目录

正文段落。

```http
GET /api/user?id=1 HTTP/1.1
Host: example.com
```

| 列 | 说明 |
| --- | --- |
| A | B |
````

图片放到 `public/images/`，然后这样引用：

```markdown
![截图说明](/images/sqli-1.png)
```

> 图片路径以 `/` 开头，表示从站点根目录开始；部署到子路径时 Astro 会自动处理站点前缀（`base`）。

## 5. 本地构建与检查

```bash
pnpm build      # 生成 dist/
pnpm preview    # 本地预览构建结果（http://localhost:4321）
pnpm check      # Astro + TypeScript 类型检查
```

构建完成后可以跑一遍自检脚本（检查页面、RSS、搜索索引是否正常）：

```bash
pnpm build
node scripts/check-build.mjs
```

## 6. 部署（三选一）

### 方案 A：Vercel（最省事，免费）

1. 把代码推到 GitHub；
2. 打开 <https://vercel.com>，Import 这个仓库；
3. Framework 会自动识别为 Astro，直接 Deploy；
4. 之后每次 `git push` 都会自动部署。

### 方案 B：Cloudflare Pages（国内访问通常更稳）

1. 代码推到 GitHub；
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → 连接仓库；
3. 构建命令 `pnpm build`，输出目录 `dist`；
4. 环境变量加一个 `NODE_VERSION=22`（避免默认 Node 版本过旧）。

### 方案 C：GitHub Pages

仓库里已经带了 `.github/workflows/deploy.yml`：

1. 推送到 GitHub 的 `main` 分支；
2. 仓库 Settings → Pages → Source 选 **GitHub Actions**；
3. 等 Actions 跑完即可访问。

注意：

- 仓库名是 `用户名.github.io` 时，`base` 保持 `'/'`；
- 仓库名是普通项目（如 `blog`）时，访问路径是 `/blog/`，需要把 `site.config.ts` 里的 `base` 改成 `'/blog'`，并重新构建。

### 方案 D：自己的服务器 / 宝塔

```bash
pnpm build
# 把 dist/ 里的内容上传到网站根目录即可
```

Nginx 参考配置：

```nginx
server {
    listen 80;
    server_name blog.example.com;
    root /var/www/blog;
    index index.html;

    location / {
        try_files $uri $uri/ $uri.html /404.html;
    }

    location ~* \.(css|js|svg|png|jpg|webp|woff2)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    error_page 404 /404.html;
}
```

HTTPS 用 `certbot --nginx` 或 Caddy 一行配置即可。国内服务器绑域名需要完成 ICP 备案。

## 7. 域名、HTTPS 与安全响应头

- 域名在托管平台里绑定，按提示加 DNS 记录即可；
- Vercel / Cloudflare / GitHub Pages 都自动签发 HTTPS 证书；
- 仓库带了 `public/_headers`（Cloudflare Pages / Netlify 会识别），默认加了 `nosniff`、`Referrer-Policy`、`X-Frame-Options` 等；
- 想上更严格的 CSP，可以放心用 `script-src 'self'`：页面里没有内联的可执行脚本。

## 8. 常见问题

**Q：`pnpm install` 提示 `Ignored build scripts` 或直接失败？**
pnpm 11 默认把所有未批准的依赖安装脚本视为错误。仓库里的 `pnpm-workspace.yaml` 已经显式允许 `esbuild`、拒绝 `sharp`（本站没用 Astro 的图片优化），正常安装不会失败。如果你以后要用 `astro:assets` 处理图片，需要把 `sharp` 改成 `true`。

**Q：Node 版本不够？**
pnpm 11 要求 Node 22+。如果只能用 Node 18/20，请改用 pnpm 10（`npm i -g pnpm@10`），Astro 本身仍可运行。

**Q：构建时报 `EPERM` / `net use` 失败？**
这是当前沙箱环境限制 Vite 探测网络盘导致的，只影响本机受限环境；正常 Windows 桌面不会出现。必要时在终端里先执行 `set ASTRO_TELEMETRY_DISABLED=1`（避免 Astro 往 `%APPDATA%` 写遥测配置）。

**Q：中文标签的 URL 很长？**
浏览器会自动百分号编码，功能正常。想用英文 slug 可以自己维护一份标签映射，或直接把标签写成英文。

**Q：搜索为什么搜不到刚写的文章？**
搜索索引在构建时生成（`/search.json`），开发模式下刷新即可，部署后需要重新构建。

**Q：改了域名，RSS 里还是旧链接？**
`site.config.ts` 里的 `url` 是构建时写死的，改完必须重新 `pnpm build`。

**Q：文章里的 `<script>` 会不会真的执行？**
不会。Markdown 里的代码块会被转义成文本；只有你自己在 `.astro` 里用 `set:html` 才会原样输出。

## 9. 内容与合规

- 只写授权测试、靶场复现和防御内容，不要发布真实目标的敏感信息；
- 默认文章许可为 CC BY-NC-SA 4.0，可在 `site.config.ts` 修改；
- 页脚已经带了“仅用于授权测试与学习”的声明，可按需调整。

---

有问题就改代码，这个站没有隐藏逻辑：所有页面都在 `src/pages`，所有样式都在 `src/styles/global.css`。
