#!/usr/bin/env node
// Usage: node scripts/new-post.mjs <daily|notes|thoughts> "文章标题" [slug]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const validCategories = ["daily", "notes", "thoughts"];
const [category, title, customSlug] = process.argv.slice(2);

if (!category || !validCategories.includes(category) || !title) {
  console.log("用法: node scripts/new-post.mjs <daily|notes|thoughts> \"文章标题\" [英文slug]");
  console.log("示例: node scripts/new-post.mjs daily \"雨天喝了杯手冲\" rainy-coffee");
  process.exit(1);
}

const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const dateStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

const slugBase =
  customSlug ||
  title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]+/gu, "")
    .trim()
    .replace(/\s+/g, "-") ||
  `${category}-${Date.now()}`;

const fileName = `${dateStr}-${slugBase}.md`;
const dirPath = path.join(ROOT, "content", category);
fs.mkdirSync(dirPath, { recursive: true });
const filePath = path.join(dirPath, fileName);

if (fs.existsSync(filePath)) {
  console.error(`文件已存在: ${filePath}`);
  process.exit(1);
}

const extraMeta = category === "daily" ? 'mood: "平静"\n' : "";
const defaultTag = category === "daily" ? "生活" : category === "notes" ? "整理" : "随想";

const template = `---
title: "${title.replace(/"/g, '\\"')}"
date: ${dateStr}
${extraMeta}tags: [${defaultTag}]
summary: ""
draft: false
---

在这里开始写你的内容……
`;

fs.writeFileSync(filePath, template, "utf8");
console.log(`已创建新文章: ${path.relative(ROOT, filePath)}`);
