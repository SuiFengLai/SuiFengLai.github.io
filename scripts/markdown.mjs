// Zero-dependency Markdown & Frontmatter engine tailored for Chinese + technical writing.

export function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function escapeAttr(str = "") {
  return escapeHtml(str).replace(/`/g, "&#96;");
}

export function sanitizeUrl(url = "") {
  const trimmed = String(url).trim();
  if (!trimmed) return "#";
  if (/^(https?:\/\/|mailto:|\/|\.\/|\.\.\/|#)/i.test(trimmed)) {
    return trimmed;
  }
  return "#";
}

export function slugifyHeading(text) {
  const cleaned = text
    .replace(/<[^>]+>/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]+/gu, "")
    .replace(/\s+/g, "-");
  return cleaned || "section";
}

export function parseFrontmatter(raw) {
  const normalized = raw.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return { data: {}, content: normalized };
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  const endAlt = endIdx === -1 && normalized.endsWith("\n---") ? normalized.length - 4 : endIdx;
  if (endAlt === -1) {
    return { data: {}, content: normalized };
  }

  const block = normalized.slice(4, endAlt);
  const content = normalized.slice(endAlt + 5).replace(/^\n+/, "");
  const data = {};
  const lines = block.split("\n");
  let activeArrayKey = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    if (activeArrayKey && /^\s+-\s+/.test(line)) {
      const val = parseScalar(line.replace(/^\s+-\s+/, "").trim());
      data[activeArrayKey].push(val);
      continue;
    }
    activeArrayKey = null;

    const match = line.match(/^([A-Za-z0-9_-]+)\s*:\s*(.*)$/);
    if (!match) continue;
    const key = match[1].trim();
    const rawVal = match[2].trim();

    if (rawVal === "") {
      data[key] = [];
      activeArrayKey = key;
    } else if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
      const inner = rawVal.slice(1, -1).trim();
      data[key] = inner
        ? inner.split(",").map((item) => parseScalar(item.trim())).filter(Boolean)
        : [];
    } else {
      data[key] = parseScalar(rawVal);
    }
  }

  return { data, content };
}

function parseScalar(val) {
  if (val === "true") return true;
  if (val === "false") return false;
  if (
    (val.startsWith('"') && val.endsWith('"')) ||
    (val.startsWith("'") && val.endsWith("'"))
  ) {
    return val.slice(1, -1);
  }
  return val;
}

const CODE_KEYWORDS = new Set([
  "const", "let", "var", "function", "return", "if", "else", "for", "while", "switch",
  "case", "break", "continue", "import", "export", "from", "default", "class", "extends",
  "new", "async", "await", "try", "catch", "finally", "throw", "typeof", "instanceof",
  "def", "lambda", "with", "as", "pass", "yield", "elif", "and", "or", "not", "in", "is",
  "None", "True", "False", "true", "false", "null", "undefined", "struct", "enum", "fn",
  "pub", "mut", "impl", "trait", "use", "mod", "match", "echo", "fi", "then", "do", "done",
  "interface", "type", "readonly", "public", "private", "protected", "static", "void"
]);

function highlightCode(code, lang = "") {
  const normalizedLang = lang.toLowerCase();
  if (!normalizedLang || normalizedLang === "text" || normalizedLang === "plain") {
    return escapeHtml(code);
  }

  const tokenRegex =
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let result = "";
  let lastIndex = 0;
  let match;

  while ((match = tokenRegex.exec(code)) !== null) {
    result += escapeHtml(code.slice(lastIndex, match.index));
    const token = match[0];

    if (
      token.startsWith("//") ||
      token.startsWith("/*") ||
      (token.startsWith("#") &&
        ["py", "python", "sh", "bash", "zsh", "shell", "yaml", "yml", "toml", "ruby"].includes(normalizedLang))
    ) {
      result += `<span class="tok-comment">${escapeHtml(token)}</span>`;
    } else if (token.startsWith('"') || token.startsWith("'") || token.startsWith("`")) {
      result += `<span class="tok-string">${escapeHtml(token)}</span>`;
    } else if (/^\d/.test(token)) {
      result += `<span class="tok-number">${escapeHtml(token)}</span>`;
    } else if (CODE_KEYWORDS.has(token)) {
      result += `<span class="tok-keyword">${escapeHtml(token)}</span>`;
    } else {
      result += escapeHtml(token);
    }
    lastIndex = tokenRegex.lastIndex;
  }

  result += escapeHtml(code.slice(lastIndex));
  return result;
}

export function renderMarkdown(markdown) {
  const state = {
    toc: [],
    slugCounts: new Map(),
    hasMath: false,
  };
  const html = renderBlocks(markdown.replace(/\r\n/g, "\n"), state);
  return {
    html,
    toc: state.toc,
    hasMath: state.hasMath,
  };
}

function uniqueSlug(text, state) {
  const base = slugifyHeading(text);
  const count = state.slugCounts.get(base) || 0;
  state.slugCounts.set(base, count + 1);
  return count === 0 ? base : `${base}-${count + 1}`;
}

function renderInline(text, state) {
  const placeholders = [];
  const stash = (html) => {
    const id = `\u0000PH${placeholders.length}\u0000`;
    placeholders.push(html);
    return id;
  };

  let s = text;

  // Inline code: handle double backticks then single backticks
  s = s.replace(/``([^`]+?)``/g, (_, code) => stash(`<code>${escapeHtml(code.trim())}</code>`));
  s = s.replace(/`([^`\n]+?)`/g, (_, code) => stash(`<code>${escapeHtml(code)}</code>`));

  // Inline LaTeX math $...$ (avoid matching currency like $10)
  s = s.replace(/(?<!\\)\$(?!\s)([^\n$]+?)(?<!\s)\$(?!\d)/g, (full, expr) => {
    if (/^\d+(?:[.,]\d+)?$/.test(expr.trim())) return full;
    state.hasMath = true;
    return stash(`<span class="math-inline">$${escapeHtml(expr)}$</span>`);
  });

  // Escape HTML before formatting replacements
  s = escapeHtml(s);

  // Images ![alt](url "title")
  s = s.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]+)&quot;)?\)/g,
    (_, alt, rawUrl, title) => {
      const url = escapeAttr(sanitizeUrl(rawUrl));
      const titleAttr = title ? ` title="${escapeAttr(title)}"` : "";
      return stash(`<img src="${url}" alt="${escapeAttr(alt)}" loading="lazy"${titleAttr} />`);
    }
  );

  // Helper for inline emphasis
  const applyEmphasis = (str) =>
    str
      .replace(/\*\*\*([^\n*]+?)\*\*\*/g, "<strong><em>$1</em></strong>")
      .replace(/\*\*([^\n*]+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^\n*]+?)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/~~([^\n~]+?)~~/g, "<del>$1</del>");

  // Links [label](url)
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, rawUrl) => {
    const cleanUrl = sanitizeUrl(rawUrl);
    const isExternal = /^https?:\/\//i.test(cleanUrl);
    const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
    return stash(`<a href="${escapeAttr(cleanUrl)}"${attrs}>${applyEmphasis(label)}</a>`);
  });

  // Bold + Italic, Bold, Italic, Strikethrough
  s = applyEmphasis(s);

  // Restore placeholders (may be nested inside links)
  for (let pass = 0; pass < 2; pass++) {
    s = s.replace(/\u0000PH(\d+)\u0000/g, (_, idx) => placeholders[Number(idx)] ?? "");
  }
  return s;
}

function isBlockStart(line, nextLine = "") {
  const t = line.trim();
  if (!t) return true;
  if (/^```/.test(t)) return true;
  if (/^\$\$$/.test(t)) return true;
  if (/^#{1,6}\s+/.test(t)) return true;
  if (/^(\*{3,}|-{3,}|_{3,})$/.test(t)) return true;
  if (/^>\s?/.test(t)) return true;
  if (/^\s*[-*+]\s+/.test(line)) return true;
  if (/^\s*\d+\.\s+/.test(line)) return true;
  if (t.includes("|") && /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(nextLine)) {
    return true;
  }
  return false;
}

function splitTableRow(row) {
  let trimmed = row.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((cell) => cell.trim());
}

function renderBlocks(markdown, state) {
  const lines = markdown.split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([A-Za-z0-9_+-]*)/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || "";
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      const rawCode = codeLines.join("\n");
      const highlightedLines = highlightCode(rawCode, lang)
        .split("\n")
        .map((ln, idx) => `<span class="code-line"><span class="line-no" aria-hidden="true">${idx + 1}</span><span class="line-txt">${ln || " "}</span></span>`)
        .join("");
      const langLabel = lang ? `<span class="code-lang">${escapeHtml(lang)}</span>` : `<span class="code-lang">code</span>`;
      out.push(
        `<div class="code-block"><div class="code-header"><div class="code-dots" aria-hidden="true"><span></span><span></span><span></span></div>${langLabel}<button type="button" class="copy-btn" data-copy-code aria-label="复制代码">复制</button></div><pre><code class="lang-${escapeAttr(lang || "text")}">${highlightedLines}</code></pre></div>`
      );
      continue;
    }

    // Display math block $$ ... $$
    if (trimmed === "$$") {
      state.hasMath = true;
      const mathLines = [];
      i++;
      while (i < lines.length && lines[i].trim() !== "$$") {
        mathLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      out.push(`<div class="math-block">$$\n${escapeHtml(mathLines.join("\n"))}\n$$</div>`);
      continue;
    }

    // Horizontal rule
    if (/^(\*{3,}|-{3,}|_{3,})$/.test(trimmed)) {
      out.push("<hr />");
      i++;
      continue;
    }

    // Headings
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rawTitle = headingMatch[2].trim();
      const rendered = renderInline(rawTitle, state);
      const id = uniqueSlug(rawTitle, state);
      if (level === 2 || level === 3) {
        state.toc.push({ level, id, text: rawTitle.replace(/[*_`~]/g, "") });
      }
      out.push(`<h${level} id="${escapeAttr(id)}"><a class="heading-anchor" href="#${escapeAttr(id)}" aria-hidden="true">#</a>${rendered}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote / Callout
    if (/^>\s?/.test(trimmed)) {
      const quoteLines = [];
      while (i < lines.length && (/^>\s?/.test(lines[i].trim()) || (lines[i].trim() === "" && i + 1 < lines.length && /^>\s?/.test(lines[i + 1].trim())))) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      const calloutMatch = quoteLines[0]?.match(/^\[!(NOTE|TIP|QUOTE|WARNING|INFO)\]\s*(.*)$/i);
      if (calloutMatch) {
        const kind = calloutMatch[1].toLowerCase();
        const labelMap = { note: "笔记", tip: "提示", quote: "摘录", warning: "注意", info: "说明" };
        const title = calloutMatch[2] || labelMap[kind] || kind.toUpperCase();
        const body = renderBlocks(quoteLines.slice(1).join("\n"), state);
        out.push(
          `<aside class="callout callout-${escapeAttr(kind)}"><div class="callout-title">${escapeHtml(title)}</div><div class="callout-body">${body}</div></aside>`
        );
      } else {
        const inner = renderBlocks(quoteLines.join("\n"), state);
        out.push(`<blockquote>${inner}</blockquote>`);
      }
      continue;
    }

    // Markdown table
    if (
      trimmed.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(lines[i + 1])
    ) {
      const headers = splitTableRow(lines[i]);
      const alignRow = splitTableRow(lines[i + 1]);
      const aligns = alignRow.map((cell) => {
        if (cell.startsWith(":") && cell.endsWith(":")) return "center";
        if (cell.endsWith(":")) return "right";
        return "left";
      });
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) {
        bodyRows.push(splitTableRow(lines[i]));
        i++;
      }
      const thead = `<thead><tr>${headers
        .map((h, idx) => `<th style="text-align:${aligns[idx] || "left"}">${renderInline(h, state)}</th>`)
        .join("")}</tr></thead>`;
      const tbody = `<tbody>${bodyRows
        .map(
          (row) =>
            `<tr>${headers
              .map((_, idx) => `<td style="text-align:${aligns[idx] || "left"}">${renderInline(row[idx] || "", state)}</td>`)
              .join("")}</tr>`
        )
        .join("")}</tbody>`;
      out.push(`<div class="table-wrap"><table>${thead}${tbody}</table></div>`);
      continue;
    }

    // Lists (unordered / ordered / task)
    if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      const listResult = parseList(lines, i, state);
      out.push(listResult.html);
      i = listResult.nextIndex;
      continue;
    }

    // Standalone image -> figure with caption
    const standaloneImg = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]+)")?\)$/);
    if (standaloneImg) {
      const [, alt, rawUrl, title] = standaloneImg;
      const url = escapeAttr(sanitizeUrl(rawUrl));
      const caption = title || alt;
      out.push(
        `<figure class="md-figure"><img src="${url}" alt="${escapeAttr(alt)}" loading="lazy" />${
          caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : ""
        }</figure>`
      );
      i++;
      continue;
    }

    // Paragraph
    const paraLines = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i], lines[i + 1] || "")) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      out.push(`<p>${paraLines.map((l) => renderInline(l, state)).join("<br />\n")}</p>`);
    } else {
      out.push(`<p>${renderInline(trimmed, state)}</p>`);
      i++;
    }
  }

  return out.join("\n");
}

function parseList(lines, startIndex, state) {
  const firstMatch = lines[startIndex].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
  const baseIndent = firstMatch[1].length;
  const isOrdered = /\d+\./.test(firstMatch[2]);
  const tag = isOrdered ? "ol" : "ul";
  const items = [];
  let i = startIndex;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      // Allow a single blank line inside a list if the next line continues the same list
      if (i + 1 < lines.length) {
        const nextMatch = lines[i + 1].match(/^(\s*)([-*+]|\d+\.)\s+/);
        if (nextMatch && nextMatch[1].length >= baseIndent) {
          i++;
          continue;
        }
      }
      break;
    }

    const match = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
    if (!match) break;

    const indent = match[1].length;
    const itemIsOrdered = /\d+\./.test(match[2]);

    if (indent < baseIndent) break;
    if (indent > baseIndent) {
      // Nested list attached to previous item
      const nested = parseList(lines, i, state);
      if (items.length > 0) {
        items[items.length - 1] += nested.html;
      }
      i = nested.nextIndex;
      continue;
    }
    if (itemIsOrdered !== isOrdered) break;

    let content = match[3];
    let liClass = "";
    const taskMatch = content.match(/^\[(x|X| )\]\s+(.*)$/);
    if (taskMatch) {
      const checked = taskMatch[1].toLowerCase() === "x";
      liClass = ' class="task-item"';
      content = `<span class="task-box${checked ? " checked" : ""}" aria-hidden="true">${checked ? "✓" : ""}</span><span>${renderInline(taskMatch[2], state)}</span>`;
    } else {
      content = renderInline(content, state);
    }

    i++;
    // Handle nested sub-list immediately following this item
    if (i < lines.length) {
      const subMatch = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+/);
      if (subMatch && subMatch[1].length > baseIndent) {
        const nested = parseList(lines, i, state);
        content += nested.html;
        i = nested.nextIndex;
      }
    }

    items.push(`<li${liClass}>${content}</li>`);
  }

  return {
    html: `<${tag}>${items.join("")}</${tag}>`,
    nextIndex: i,
  };
}

export function extractPlainText(markdown) {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`[^`]+`/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?(\[![A-Z]+\])?\s?/gm, "")
    .replace(/[*_~>-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function estimateReading(markdown) {
  const plain = extractPlainText(markdown);
  const cjkCount = (plain.match(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g) || []).length;
  const latinWords = (plain.replace(/[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/g, " ").match(/[A-Za-z0-9_]+/g) || []).length;
  const totalWords = cjkCount + latinWords;
  const minutes = Math.max(1, Math.round(cjkCount / 360 + latinWords / 220));
  return { words: totalWords, minutes };
}
