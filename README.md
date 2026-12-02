# SuiFengLai.github.io

个人博客源码仓库，聚焦 **日常 / 笔记 / 思考** 三大栏目，零外部依赖静态构建，通过 GitHub Actions 自动部署至 `https://suifenglai.github.io/`。

## 特色

- 星夜毛玻璃暗色模式 + 晴空清透浅色模式
- 前台实时可调主题色相（Hue Slider + 预设色板，自动本地记忆）
- 首页打字机动态标语、一言短句切换、3D 翻转头像、本地实时时钟
- 原生 Markdown 写作，支持目录 TOC、带行号和一键复制的代码块、Callout、表格、任务列表与按需 KaTeX 数学公式
- 全文即时搜索（`/` 或 `⌘K`）、按年份与标签归档、RSS 订阅（`/feed.xml`）与 Sitemap

## 目录结构

```text
.
├── content/
│   ├── daily/        # 日常
│   ├── notes/        # 笔记
│   ├── thoughts/     # 思考
│   └── about.md      # 关于页面
├── public/           # 静态资源（图片、自定义头像等，构建时原样复制到站点根目录）
├── scripts/
│   ├── build.mjs     # 静态站点构建脚本
│   ├── dev.mjs       # 本地热重载预览服务
│   ├── markdown.mjs  # 零依赖 Markdown / Frontmatter 解析器
│   └── new-post.mjs  # 一键新建文章脚本
├── src/              # 样式、前端交互脚本与图标
└── site.config.json  # 站点标题、简介、标语、一言、社交链接等集中配置
```

## 日常使用

```bash
# 1. 新建文章（daily | notes | thoughts）
npm run new -- daily "今天的一点小事"

# 2. 本地实时预览（http://127.0.0.1:4321）
npm run dev

# 3. 单独执行构建（产物输出至 dist/）
npm run build

# 4. 推送至 main 分支即自动部署上线
git add .
git commit -m "post: 添加新文章"
git push
```
