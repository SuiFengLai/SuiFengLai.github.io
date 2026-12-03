# SuiFengLai.github.io

个人博客源码仓库，聚焦 **日常 / 笔记 / 思考** 三大栏目，静谧深炭极简固定主题 + 无刷新切页（音乐与时钟不断流）+ 悬浮 LED 点阵时钟 + 悬浮音乐播放器，零外部依赖静态构建并通过 GitHub Actions 自动部署至 `https://suifenglai.github.io/`。

## 特色

- 静谧深炭极简固定主题 + 柔丁香紫（`#CDBBFF`）单一点缀 + 细腻微点阵底纹
- 无刷新局部路由切换（PJAX）：站内切页时左下角音乐持续不断流、右侧悬浮时钟不重置
- 右侧悬浮 Canvas 2D 7×10 LED 点阵粒子时钟：卡片任意空白区域均可自由拖动（双击复位），轻点画布绽放彩色粒子
- 左下角悬浮音乐播放器：内置《Summer》与《起风了》，支持切歌、进度拖动、曲目列表与收起
- 关于页内置圆形社交图标（GitHub / Bilibili / CSDN）
- 原生 Markdown 写作，支持目录 TOC、带行号和一键复制的代码块、Callout、表格、任务列表与按需 KaTeX 公式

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
