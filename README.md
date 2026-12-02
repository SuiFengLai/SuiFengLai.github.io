# SuiFengLai.github.io

个人博客源码仓库，聚焦 **日常 / 笔记 / 思考** 三大栏目，清风盛夏固定主题 + 全屏动态视频背景 + 悬浮 LED 点阵时钟 + 悬浮音乐播放器，零外部依赖静态构建并通过 GitHub Actions 自动部署至 `https://suifenglai.github.io/`。

## 特色

- 固定**清风森绿 × 晴空天青**毛玻璃主题，搭配双动态风景视频背景（丁达尔光 / 孤树晴云，顶部一键切换）
- 思源宋体标题 + Plus Jakarta Sans / 思源黑体正文 + 行草艺术字「随」
- 右侧悬浮可拖动/收起的 Canvas 2D 7×10 LED 点阵粒子时钟
- 左下角悬浮玻璃音乐播放器（内置《Summer》与《起风了》，支持切歌、进度拖动、曲目列表与收起）
- 原生 Markdown 写作，支持目录 TOC、带行号和一键复制的代码块、Callout、表格、任务列表与按需 KaTeX 数学公式
- 全文即时搜索（`/` 或 `⌘K`）、按年份与标签归档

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
