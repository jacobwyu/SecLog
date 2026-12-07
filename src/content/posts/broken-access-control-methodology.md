---
title: "越权漏洞的排查方法论：从 IDOR 到批量赋值"
description: "越权不是「没登录」，而是「登录了也能碰别人的数据」。整理水平/垂直越权的高频入口、测试流程和修复清单。"
date: 2026-10-20
tags: ["越权", "代码审计", "方法论"]
---

这类漏洞通常不需要复杂的利用技巧，一个自增 ID 就能拖走全站订单。下面从认证与授权的区别说起。

## 越权不是「没登录」

认证（Authentication）回答"你是谁"，授权（Authorization）回答"你能做什么"。越权漏洞几乎都出在第二个问题上：**用户已经登录，但系统没有校验他能不能操作这个资源**。

这类漏洞通常不依赖复杂技巧，危害却不低：一个自增 ID 就能拖走全站订单，一个 `role` 参数就能把自己变成管理员。

## 两类越权

| 类型 | 定义 | 例子 |
| --- | --- | --- |
| 水平越权 | 同级用户之间互相访问资源 | A 用户改 `order_id` 看到 B 的订单 |
| 垂直越权 | 低权限用户执行高权限操作 | 普通用户访问 `/admin/deleteUser` |

实际场景里两者常一起出现：先水平越权拿到管理员 ID，再垂直越权调用管理接口。

## 三个高频入口

### 1. 前端隐藏不等于后端鉴权

管理按钮在前端根据角色隐藏，但接口没有任何校验，是最经典的垂直越权：

```js
// 前端：普通用户看不到这个按钮
{user.isAdmin && <button onClick={() => fetch('/api/admin/users', {method: 'DELETE'})}>删除用户</button>}
```

攻击者不需要点按钮，直接构造请求即可。**前端的任何判断都只是交互优化，不是安全边界。**

### 2. 用请求参数决定数据归属

```java
// 危险：userId 来自客户端
@GetMapping("/api/orders")
public List<Order> orders(@RequestParam Long userId) {
    return orderRepository.findByUserId(userId);
}
```

把 `userId` 换成别人的就能读到别人的订单。正确做法是从会话或 Token 中取当前用户，客户端参数最多用来做二次过滤：

```java
@GetMapping("/api/orders")
public List<Order> orders(@AuthenticationPrincipal LoginUser user) {
    return orderRepository.findByUserId(user.getId());
}
```

### 3. 批量赋值（Mass Assignment）

框架把请求体自动绑定到实体上，攻击者顺带提交了不该改的字段：

```java
// 请求体里多写一个 "role": "ADMIN"
@PostMapping("/api/profile")
public User update(@RequestBody User user) {
    return userRepository.save(user);
}
```

修复方式是使用明确的 DTO，只接收允许修改的字段：

```java
public record ProfileUpdateRequest(String nickname, String avatar) {}
```

### 4. 导出、删除与状态流转

查询接口有校验，不代表同类资源接口都有。导出 Excel、批量删除、审批通过、退款这些"动作接口"经常被遗漏，而且一旦成功，影响面比读数据大得多。

## 测试流程

1. **准备两个同级账号 A、B**，再准备一个低权限账号和一个管理员账号；
2. **建立资源清单**：订单、地址、消息、文件、工单，每个都记录 ID 的形态（自增、UUID、哈希）；
3. **替换归属参数**：用 A 的会话访问 B 的资源 ID，观察响应码、响应体长度和业务字段；
4. **横向遍历**：小范围递增 ID，看是否出现不属于自己的数据；
5. **纵向提权**：用低权限会话直接请求管理接口，注意方法覆盖（`GET` 换成 `POST/PUT/DELETE`）；
6. **关注"假失败"**：前端提示无权限，但后端已经执行成功；或者返回 200 但 `data` 为空，实际是过滤条件写错。

Burp 的 Autorize 插件可以自动重放请求并对比不同账号的响应，适合在浏览业务时顺手记录。

## 一个典型的修复

问题代码通常长这样：

```java
@GetMapping("/api/files/{id}")
public File download(@PathVariable Long id) {
    return fileService.getById(id);   // 只按主键查，没校验归属
}
```

修复时把"归属"写进查询条件，而不是查出来再判断：

```java
@GetMapping("/api/files/{id}")
public File download(@PathVariable Long id, @AuthenticationPrincipal LoginUser user) {
    return fileService.getByIdAndOwner(id, user.getId())
        .orElseThrow(() -> new AccessDeniedException("无权访问"));
}
```

查询条件里带 `owner_id` 的好处是：即使某条分支忘记判断，数据库层也不会返回别人的数据。这比"查出来再 `if` 一下"更难写漏。

另外，**UUID 不是权限控制**。它只是让 ID 难以猜测，一旦 UUID 出现在分享链接、日志或前端接口里，就等同于明文 ID。

## 修复清单

- 所有涉及资源的路由，统一走鉴权中间件，默认拒绝；
- 数据归属校验下沉到查询条件，不要依赖前端传参；
- 管理接口与普通接口分开部署或至少分开鉴权链；
- 敏感操作（删除、导出、改角色）增加二次确认与审计日志；
- 对越权访问返回 403 而不是 404 之外的信息泄露，同时记录告警；
- 在 CI 里加接口级越权测试，用两个账号跑一遍关键路径。

## 小结

越权漏洞的排查没有太多"技巧"，靠的是**把每个资源的归属关系画清楚**，然后逐个接口验证。写代码时记住一句话：客户端传来的 ID 只是"想访问谁"，会话里的身份才是"能访问谁"。
