#!/usr/bin/env node
/**
 * 新建文章：pnpm new "文章标题" [slug]
 * 生成 src/content/posts/<date>-<slug>.md，并填入 frontmatter 模板。
 */
import { mkdir, writeFile, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const postsDir = join(root, 'src', 'content', 'posts');

const title = process.argv[2];
const slugArg = process.argv[3];

if (!title) {
  console.error('用法: pnpm new "文章标题" [slug]');
  console.error('示例: pnpm new "SQL 注入入门" sql-injection');
  process.exit(1);
}

const today = new Date();
const date = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, '0'),
  String(today.getDate()).padStart(2, '0'),
].join('-');

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

const slug = (slugArg ? slugify(slugArg) : slugify(title)) || 'post';
const filename = `${date}-${slug}.md`;
const filepath = join(postsDir, filename);

const template = `---
title: "${title.replaceAll('"', '\\"')}"
description: "一句话说明这篇文章解决了什么问题。"
date: ${date}
tags: []
draft: true
---

## 背景

为什么要写这篇？遇到了什么现象？

## 过程

## 结论

## 参考

`;

try {
  await access(filepath);
  console.error(`文件已存在：${filepath}`);
  process.exit(1);
} catch {
  // 不存在才继续
}

await mkdir(postsDir, { recursive: true });
await writeFile(filepath, template, 'utf8');

console.log(`已创建：src/content/posts/${filename}`);
console.log('写完后把 frontmatter 里的 draft 改成 false 即可发布。');
