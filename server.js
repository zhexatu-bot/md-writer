const express = require('express');
const path = require('path');
const fs = require('fs');
const mammoth = require('mammoth');
const { marked } = require('marked');
const hljs = require('highlight.js');

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'renderer')));

const PORT = 3459;

// 配置 marked 使用 highlight.js
marked.setOptions({
  highlight: (code, lang) => {
    if (lang && hljs.getLanguage(lang)) {
      return hljs.highlight(code, { language: lang }).value;
    }
    return hljs.highlightAuto(code).value;
  },
  breaks: true,
  gfm: true,
});

// ========== Word 导入 ==========
app.post('/api/import-docx', async (req, res) => {
  try {
    const { data } = req.body; // base64
    const buffer = Buffer.from(data, 'base64');
    const result = await mammoth.convertToMarkdown({ buffer });
    res.json({ markdown: result.value, messages: result.messages });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ========== Markdown 转 HTML ==========
app.post('/api/render', (req, res) => {
  try {
    const { markdown } = req.body;
    const html = marked(markdown || '');
    res.json({ html });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ========== 导出 HTML ==========
app.post('/api/export-html', (req, res) => {
  try {
    const { html, title } = req.body;
    const fullHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<title>${title || 'Document'}</title>
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/highlight.js@11.9.0/styles/github.min.css">
<style>
  body { max-width: 800px; margin: 40px auto; padding: 0 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif; line-height: 1.8; color: #333; }
  h1 { border-bottom: 2px solid #eee; padding-bottom: 8px; }
  h2 { border-bottom: 1px solid #eee; padding-bottom: 6px; }
  code { background: #f5f5f5; padding: 2px 6px; border-radius: 3px; font-size: 0.9em; }
  pre { background: #f8f8f8; padding: 16px; border-radius: 8px; overflow-x: auto; }
  pre code { background: none; padding: 0; }
  blockquote { border-left: 4px solid #4f46e5; margin: 0; padding: 8px 16px; color: #666; background: #f9f9f9; }
  table { border-collapse: collapse; width: 100%; margin: 16px 0; }
  th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
  th { background: #f5f5f5; font-weight: 600; }
  img { max-width: 100%; }
</style>
</head>
<body>${html}</body>
</html>`;
    res.json({ html: fullHtml });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ========== 模板列表 ==========
app.get('/api/templates', (req, res) => {
  const tplDir = path.join(__dirname, 'templates');
  const files = fs.readdirSync(tplDir).filter(f => f.endsWith('.md'));
  const templates = files.map(f => {
    const content = fs.readFileSync(path.join(tplDir, f), 'utf-8');
    const name = f.replace('.md', '');
    return { id: name, name: getTemplateName(name), content };
  });
  res.json(templates);
});

function getTemplateName(id) {
  const map = {
    'paper': '学术论文',
    'report': '实验报告',
    'notes': '课程笔记',
    'weekly': '周报/月报',
    'resume': '简历',
    'blog': '博客文章',
    'readme': 'README 文档',
  };
  return map[id] || id;
}

// ========== 保存/加载文件 ==========
app.post('/api/save-file', (req, res) => {
  try {
    const { content, filePath } = req.body;
    fs.writeFileSync(filePath, content, 'utf-8');
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/load-file', (req, res) => {
  try {
    const { filePath } = req.body;
    const content = fs.readFileSync(filePath, 'utf-8');
    res.json({ content });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Markdown 写作台: http://localhost:${PORT}`));
module.exports = app;
