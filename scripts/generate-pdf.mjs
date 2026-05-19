import { marked } from 'marked';
import { readFileSync, writeFileSync } from 'fs';
import { execSync } from 'child_process';
import { join } from 'path';

const root = process.cwd();

const md = readFileSync(join(root, 'docs/tutorial/服装进销存Web开发教程.md'), 'utf-8');

const css = `
  @page { margin: 2cm; size: A4; }
  body { font-family: 'Microsoft YaHei', 'PingFang SC', Helvetica, Arial, sans-serif; font-size: 12pt; line-height: 1.8; color: #1a1a1a; max-width: 800px; margin: 0 auto; padding: 0; }
  h1 { font-size: 22pt; color: #1677ff; border-bottom: 3px solid #1677ff; padding-bottom: 8px; margin-top: 40px; page-break-before: always; }
  h1:first-of-type { page-break-before: avoid; }
  h2 { font-size: 16pt; color: #333; border-bottom: 1px solid #e8e8e8; padding-bottom: 4px; margin-top: 30px; }
  h3 { font-size: 13pt; color: #555; margin-top: 20px; }
  pre { background: #f6f8fa; border: 1px solid #e8e8e8; border-radius: 6px; padding: 14px; font-size: 10pt; line-height: 1.5; overflow-x: auto; white-space: pre-wrap; word-break: break-all; }
  code { font-family: 'Cascadia Code', 'Consolas', 'Courier New', monospace; font-size: 10pt; background: #f0f0f0; padding: 2px 5px; border-radius: 3px; }
  pre code { background: none; padding: 0; }
  table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 11pt; }
  th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
  th { background: #f5f5f5; font-weight: 600; }
  blockquote { border-left: 4px solid #1677ff; margin: 16px 0; padding: 8px 16px; background: #f0f5ff; border-radius: 0 4px 4px 0; }
  blockquote p { margin: 4px 0; }
  ul, ol { padding-left: 24px; }
  li { margin: 4px 0; }
  hr { border: none; border-top: 2px dashed #ddd; margin: 30px 0; }
  .cover { text-align: center; padding-top: 200px; page-break-after: always; }
  .cover h1 { font-size: 28pt; border: none; color: #1677ff; margin-bottom: 20px; }
  .cover .subtitle { font-size: 14pt; color: #666; margin-bottom: 40px; }
  .cover .meta { font-size: 11pt; color: #999; }
  .cover .line { width: 100px; height: 3px; background: #1677ff; margin: 30px auto; }
  a { color: #1677ff; text-decoration: none; }
`;

const toc = [];
const tokens = marked.lexer(md);
let body = '';

for (const token of tokens) {
  if (token.type === 'heading' && token.depth <= 2) {
    const id = token.text.replace(/\s+/g, '-').replace(/[：:：]+/g, '').toLowerCase();
    if (token.depth === 1) {
      body += `\n<h1 id="${id}">${token.text}</h1>\n`;
      toc.push({ depth: 1, text: token.text, id });
    } else if (token.depth === 2) {
      body += `\n<h2 id="${id}">${token.text}</h2>\n`;
      toc.push({ depth: 2, text: token.text, id });
    }
  } else if (token.type === 'code') {
    body += `\n<pre><code>${escapeHtml(token.text)}</code></pre>\n`;
  } else if (token.type === 'paragraph') {
    body += `<p>${token.text}</p>\n`;
  } else if (token.type === 'list') {
    const tag = token.ordered ? 'ol' : 'ul';
    body += `<${tag}>\n`;
    for (const item of token.items) {
      body += `  <li>${item.text}</li>\n`;
    }
    body += `</${tag}>\n`;
  } else if (token.type === 'table') {
    body += '<table>\n<thead><tr>';
    for (const h of token.header) {
      body += `<th>${h}</th>`;
    }
    body += '</tr></thead>\n<tbody>\n';
    for (const row of token.rows) {
      body += '<tr>';
      for (const cell of row) {
        body += `<td>${cell}</td>`;
      }
      body += '</tr>\n';
    }
    body += '</tbody>\n</table>\n';
  } else if (token.type === 'blockquote') {
    body += `<blockquote>${token.text}</blockquote>\n`;
  } else if (token.type === 'hr') {
    body += '<hr>\n';
  }
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

let tocHtml = '<div class="cover"><h1>服装进销存 Web 开发教程</h1><div class="line"></div><div class="subtitle">从零开始的 Web 应用开发全流程讲解</div><div class="meta">适合学生和初学者的完整教程</div></div>';
tocHtml += '<div style="page-break-before: always;"><h2 style="border: none; text-align: center; font-size: 18pt; color: #333;">目录</h2><ul style="list-style: none; padding: 0; margin-top: 30px;">';
for (const item of toc) {
  const indent = item.depth === 2 ? 'padding-left: 24px; font-size: 11pt;' : '';
  tocHtml += `<li style="margin: 6px 0; ${indent}"><a href="#${item.id}" style="text-decoration: none; color: #1677ff;">${item.text}</a></li>`;
}
tocHtml += '</ul></div>';

const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${tocHtml}${body}</body></html>`;

const htmlPath = join(root, 'docs/tutorial/tutorial.html');
writeFileSync(htmlPath, html, 'utf-8');
console.log('HTML written to:', htmlPath);

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const pdfPath = join(root, 'docs/tutorial/服装进销存Web开发教程.pdf');

try {
  execSync(
    `"${edgePath}" --headless --disable-gpu --print-to-pdf="${pdfPath}" --no-margins "${htmlPath}"`,
    { stdio: 'pipe', timeout: 30000 }
  );
  console.log('PDF generated at:', pdfPath);
} catch (e) {
  console.log('Edge PDF generation failed:', e.message);
  process.exit(1);
}
