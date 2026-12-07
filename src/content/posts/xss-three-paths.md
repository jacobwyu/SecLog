---
title: "XSS 的三条路径：反射、存储与 DOM"
description: "同样是弹窗，成因和修复方式完全不同。按上下文拆解反射型、存储型与 DOM 型 XSS，以及 CSP 到底能兜住什么。"
date: 2026-11-12
tags: ["XSS", "前端安全", "漏洞原理"]
---

同样是弹窗，危害却可能从"自己中招"到"全站用户中招"。下面按数据流经的位置，把反射、存储、DOM 三类 XSS 拆开看。

## 三种 XSS 的本质区别

很多人把 XSS 等同于"输入 `<script>alert(1)</script>` 能弹窗"，但真正决定危害和修复方式的是**数据经过了哪里**：

| 类型 | 恶意数据在哪 | 谁负责编码 | 典型场景 |
| --- | --- | --- | --- |
| 反射型 | URL / 表单，随请求进来 | 服务端模板 | 搜索结果页、错误提示 |
| 存储型 | 数据库，被持久化 | 服务端模板 | 评论、昵称、工单、日志面板 |
| DOM 型 | 浏览器端，从未到服务端 | 前端代码 | `location.hash`、`innerHTML` |

存储型最危险：一次注入，所有访问该页面的用户都会中招，包括管理员。DOM 型最容易被漏掉：服务端日志里看不到 payload，WAF 也拦不到。

## 上下文决定 payload

XSS 的修复原则是**按输出位置编码**，攻击者要做的则是反过来：先判断自己落在哪个上下文。

### HTML 文本

最直接的位置，`<` 和 `>` 会被解析成标签：

```html
<div class="comment">用户输入在这里</div>
```

输入 `<img src=x onerror=alert(1)>` 即可执行。若服务端只过滤了 `<script>`，这个 payload 依然有效。

### HTML 属性

属性值里的 payload 需要先闭合引号：

```html
<input value="用户输入">
```

```html
"><svg onload=alert(1)>
```

如果属性没有引号，甚至可以用空格分隔出新的属性，例如 `autofocus onfocus=alert(1)`。

### JavaScript 字符串

这是最容易被低估的位置：

```html
<script>
  var keyword = "用户输入";
</script>
```

浏览器解析 `<script>` 时，会先找 `</script>` 结束标签，再交给 JS 引擎。所以即使引号被转义，只要能注入 `</script>`，就能跳出字符串：

```html
</script><img src=x onerror=alert(1)>
```

正确做法不是转义引号，而是把数据放在 `data-*` 属性里，用 `JSON.parse` 读取；或者使用服务端模板的 `tojson` 过滤器。

### URL 与 CSS

`href="javascript:..."`、`src="data:text/html,..."`、以及 `style` 里的 `url()` 都曾是入口。对 URL 要做协议白名单，而不只是转义字符。

## DOM 型：找 source 和 sink

DOM 型的核心是"不可信数据从哪来、流到哪去"。常见 source：

- `location.hash` / `location.search`
- `document.referrer`
- `postMessage` 的 `event.data`
- `localStorage` / `sessionStorage`

常见 sink：

```js
element.innerHTML = data;      // 直接解析 HTML
document.write(data);          // 文档流注入
eval(data);                    // 代码执行
setTimeout(data, 0);           // 字符串会被当作代码
element.setAttribute("href", data); // javascript: 协议
```

一个典型漏洞长这样：

```js
const name = decodeURIComponent(location.hash.slice(1));
document.querySelector("#greeting").innerHTML = `你好，${name}`;
```

访问 `/#<img src=x onerror=alert(document.domain)>` 就会触发。修复时不要只做黑名单替换，应该改用 `textContent`：

```js
document.querySelector("#greeting").textContent = `你好，${name}`;
```

必须渲染富文本时，使用 DOMPurify 这类经过审计的库，并配置允许的标签与属性。

## 防御：编码在前，CSP 在后

**第一层：输出编码。** 在数据进入 HTML 的最后一刻，按上下文编码。现代模板引擎默认开启自动转义，但下面这些写法会绕过它：

```js
// React
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// Vue
<div v-html="userInput"></div>
```

**第二层：CSP。** 内容安全策略能在 XSS 已经发生时限制危害，尤其是禁止内联脚本：

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-随机值'; object-src 'none'; base-uri 'none'
```

注意 `unsafe-inline` 会让 CSP 形同虚设；仅靠 `script-src 'self'` 也挡不住同源下的 JSONP 或上传点。CSP 是纵深防御，不是修复方案。

**第三层：Cookie 安全属性。** 给会话 Cookie 加上 `HttpOnly`，让 XSS 无法直接读取；再加上 `Secure` 与 `SameSite=Lax`，缩小 CSRF 面。

## 检测思路

1. 先枚举所有回显位置：URL 参数、请求头（`Referer`、`User-Agent`）、表单字段、文件名；
2. 每个位置用唯一标记（如 `xss123`）定位，观察是否原样出现在 HTML、属性还是脚本里；
3. 按上下文构造闭合方式，而不是无脑打 `<script>`；
4. 存储型要关注"二次访问"，尤其是后台管理页面；
5. DOM 型用浏览器开发者工具断点跟 `innerHTML`、`eval`，或者直接搜源码里的 sink。

## 小结

XSS 不是"过滤尖括号"的问题，而是**数据在哪个上下文被解释**的问题。把输出编码做对，CSP 和 HttpOnly 才有意义；只靠 WAF 和黑名单，迟早会被一个冷门标签绕过。
