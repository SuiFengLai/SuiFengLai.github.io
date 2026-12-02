#!/usr/bin/env node
// Local preview server with automatic rebuild on content/style changes.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite } from "./build.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT || 4321);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
};

buildSite();

const watchTargets = ["content", "src", "site.config.json"];
let rebuildTimer = null;

for (const target of watchTargets) {
  const full = path.join(ROOT, target);
  if (!fs.existsSync(full)) continue;
  try {
    fs.watch(full, { recursive: true }, () => {
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(() => {
        try {
          console.log("[dev] 检测到文件变动，重新构建中...");
          buildSite();
        } catch (err) {
          console.error("[dev] 构建失败:", err);
        }
      }, 150);
    });
  } catch {
    // Some filesystems do not support recursive watch
  }
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  let filePath = path.join(DIST, urlPath);

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    const withHtml = `${filePath}.html`;
    if (fs.existsSync(withHtml)) {
      filePath = withHtml;
    } else {
      const notFound = path.join(DIST, "404.html");
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "Not Found");
      return;
    }
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`\n本地预览已启动: http://127.0.0.1:${PORT}\n按 Ctrl+C 退出。\n`);
});
