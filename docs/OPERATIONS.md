# 日常操作手册

站点：<https://jacobwyu.github.io/SecLog/>
仓库：<https://github.com/jacobwyu/SecLog>

日常改内容有三种方式，按场景选：

| 场景 | 推荐方式 |
| --- | --- |
| 写文章、改错别字、传图片 | GitHub 网页（不用装任何东西） |
| 长期维护、调样式、批量改 | 本地开发（装 Node） |
| 改布局/配置/主题 | 找这个会话里的助手，或本地改 |

不管用哪种方式，最后都是提交到 `main` 分支，GitHub Actions 会自动构建并发布，大约 1 分钟。

---

## 1. 发一篇新文章（GitHub 网页）

1. 打开 <https://github.com/jacobwyu/SecLog/tree/main/src/content/posts>
2. 点右上角 **Add file → Create new file**
3. 文件名写英文 slug，例如 `sql-injection-basics.md`
   - 不要用中文、空格、大写字母
   - 文件名就是 URL：`.../posts/sql-injection-basics/`
4. 正文最上面粘贴 frontmatter（可以直接复制 [post-template.md](post-template.md)）：

```markdown
---
title: "SQL 注入入门"
description: "一句话说明这篇文章讲什么，会显示在首页列表和搜索结果里。"
date: 2026-12-08
---

## 背景

正文从这里开始。
```

5. 往下写 Markdown 正文，支持标题、列表、表格、引用、代码块、图片
6. 点 **Commit changes**，说明随便写，例如 `Add post: SQL 注入入门`，提交到 `main`
7. 等 1 分钟左右，打开 `https://jacobwyu.github.io/SecLog/posts/sql-injection-basics/`

### frontmatter 字段

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` | 是 | 文章标题 |
| `description` | 是 | 摘要，首页和搜索里会显示 |
| `date` | 是 | 格式必须是 `YYYY-MM-DD` |
| `updated` | 否 | 更新日期，显示 `Revised` |
| `draft` | 否 | 写 `true` 时只在本地开发可见，线上不会出现 |
| `featured` | 否 | 写 `true` 时标题后加红色 `NEW` |

> 发文章时不要写 `draft: true`，否则构建时会被排除。

### 文章里写代码

````markdown
```http
GET /api/user?id=1 HTTP/1.1
Host: example.com
```
````

代码块会自动高亮、加复制按钮；长行会自动换行。

---

## 2. 修改或删除已有文章

- **改**：打开文章文件 → 右上角铅笔图标 → 改 → Commit changes
- **删**：打开文章文件 → 右上角垃圾桶图标 → Commit changes
- **改标题/日期**：改 frontmatter，提交后首页和归档会自动更新

删除是安全的，历史还在 git 里，随时能找回。

---

## 3. 上传图片

截图统一放到 `public/images/`：

1. 打开 <https://github.com/jacobwyu/SecLog/tree/main/public/images>
2. **Add file → Upload files**，把图片拖进去
3. Commit
4. 文章里这样引用：

```markdown
![SQL 注入报错截图](/images/sqli-error.png)
```

要点：

- 路径写 `/images/文件名`，**不要**写 `/SecLog/images/...`
  构建时会自动补上 `/SecLog` 前缀，以后绑独立域名也不用改文章
- 文件名用英文小写 + 连字符，别用中文和空格
- 截图先压缩，宽度 1200px 以内、单张 500KB 以内就够
- 支持 png / jpg / webp

---

## 4. 改页面上的文字

| 想改什么 | 文件 |
| --- | --- |
| 首页那句介绍 | `src/pages/index.astro` 里的 `home-intro` 段落 |
| 站点名、tagline、description、作者 | `site.config.ts` |
| 导航链接 | `site.config.ts` 的 `nav` |
| 页脚文字、版权 | `src/layouts/BaseLayout.astro` |
| 头像 | 替换 `public/portrait.jpg`（正方形） |
| 网站图标 | 替换 `public/favicon.svg` |
| 配色、字体、间距 | `src/styles/global.css` 顶部的 `:root` |

改 `site.config.ts` 时注意引号和逗号，改坏了构建会失败；不确定就找助手改。

---

## 5. 看部署有没有成功

每次提交后打开：

<https://github.com/jacobwyu/SecLog/actions>

- 最新一条 **Deploy to GitHub Pages** 变成绿色 ✅ 就发布成功了
- 红色 ❌ 点进去看哪一步失败，把错误发给助手
- 页面没变化先按 `Ctrl + F5` 强制刷新，CDN 偶尔要等一两分钟

---

## 6. 改错了怎么回滚

GitHub 网页上：

1. 打开仓库的 **Commits** 历史
2. 找到改错的那次提交
3. 点提交详情右上角的 **Revert**（或手动把文件改回去）
4. 提交后会自动重新部署

本地也可以用 `git revert <commit>`，不要用 `git reset --hard` 推远程。

---

## 7. 在本地写（可选，长期推荐）

需要 Node.js 22+ 和 pnpm 11：

```bash
git clone https://github.com/jacobwyu/SecLog.git
cd SecLog
pnpm install
pnpm dev
```

- 本地预览：`http://localhost:4321/SecLog/`
- 构建：`pnpm build`
- 自检：`node scripts/check-build.mjs`
- 新建文章：`pnpm new "文章标题" slug`
- 改完提交：`git add . && git commit -m "..." && git push`

注意本地和线上会同时改同一个仓库，动手前先 `git pull`。

---

## 8. 绑定自己的域名

前提：已经买好域名。

1. 域名 DNS 加一条 `CNAME`，指向 `jacobwyu.github.io`
2. GitHub 仓库 **Settings → Pages → Custom domain** 填域名并保存
3. 等 GitHub 签发 HTTPS（通常几分钟到几小时）
4. 改 `site.config.ts`：

```ts
url: 'https://你的域名.com',
base: '/',
```

5. 提交推送，等部署完成
6. 让助手重新生成 `public/og.png`（图上有旧地址）

> `base` 必须改回 `'/'`，否则所有资源和链接都会 404。

---

## 9. 常见问题

**文章提交了，线上 404？**
- 看 Actions 是否成功
- 文件名/URL 是否一致
- 是否写了 `draft: true`
- `date` 是否是 `YYYY-MM-DD`

**图片不显示？**
- 图片是否在 `public/images/` 下
- 文章里是否写 `/images/文件名`
- 文件名大小写是否一致（Linux 服务器区分大小写）

**首页没更新？**
- 等 Actions 跑完，强刷
- 首页只显示最新 6 篇，旧文章去 `/archive/`

**构建失败？**
- 打开 Actions 里红色的步骤，把日志发给助手
- 最常见的是 Markdown frontmatter 引号没闭合，或 `site.config.ts` 改坏了

**本地删了文章，构建出来还在？**
Astro 的内容缓存有时会保留已删除的条目。删掉 `.astro` 和 `node_modules/.astro` 两个目录，再 `pnpm build` 即可。线上是全新检出，不会出现这个问题。

---

## 10. 内容提醒

- 只写授权测试、靶场复现和防御内容，不要贴真实目标的敏感数据
- 发布前确认没有客户信息、内网地址、Cookie/Token
- 所有内容都在 git 历史里，删掉也会留痕，敏感信息不要提交
