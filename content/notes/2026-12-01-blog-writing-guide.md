---
title: "小窝写作与维护备忘录"
date: 2026-12-01
tags: [博客, Markdown, 备忘]
summary: "一份给自己看的站点使用指南：如何快速新建日常/笔记/思考文章、本地实时预览，以及 Markdown 排版语法速查。"
---

这篇笔记记录了本博客的日常写作工作流和支持的 Markdown 扩展语法，方便以后随时查阅。

## 快速新建一篇文章

文章按照栏目分别存放在 `content/` 下的三个目录里：

| 目录 | 对应栏目 | 适合记录的内容 |
| :--- | :---: | :--- |
| `content/daily/` | 日常 | 生活片段、心情随记、简短动态 |
| `content/notes/` | 笔记 | 学习整理、技术备忘、读书摘录 |
| `content/thoughts/` | 思考 | 长文随笔、观点复盘、阶段总结 |

可以直接在终端用内置脚本一键生成带模板的文章：

```bash
# 新建一篇日常
npm run new -- daily "今天遇到的一件开心事" happy-day

# 新建一篇笔记
npm run new -- notes "Git 常用命令速查" git-cheatsheet

# 启动本地实时预览（默认 http://127.0.0.1:4321）
npm run dev
```

写完保存后，只需常规 `git add`、`git commit` 并 `git push` 到 `main` 分支，GitHub Actions 会在几十秒内自动构建并发布到线上。

## 常用排版与扩展特性

### 提示块（Callout）

> [!TIP] 小技巧
> 在日常文章中，如果正文较短且没有二级标题，它会自动在「日常」列表页直接展开，像朋友圈或轻日记一样顺滑阅读。

### 待办清单

- [x] 静谧深炭极简固定主题 + 柔丁香紫点缀
- [x] 无刷新平滑切页（音乐与悬浮时钟持续不断流）
- [x] 右侧悬浮可自由拖动的 LED 点阵粒子时钟
- [x] 支持全文即时搜索（按 `/` 或 `⌘K`）
- [ ] 持续写下更多日常、笔记与思考

### 数学公式支持

当文章中出现行内公式如 $E = mc^2$ 或块级公式时，构建器会自动按需引入 KaTeX 渲染，普通文章则保持零额外网络请求：

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

## 个性化配置

打开根目录的 `site.config.json`，即可随时修改：
1. 站点名称、个人简介、状态文案与关于页社交链接
2. 首页打字机轮播标语（`taglines`）与一言池（`quotes`）
3. 音乐歌单（`music`），以及上传 `public/avatar.jpg` 后配置 `"avatarImage": "/avatar.jpg"` 替换头像。
