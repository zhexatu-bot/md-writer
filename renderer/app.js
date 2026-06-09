(() => {
  const $ = id => document.getElementById(id);
  const editor = $('editor');
  const preview = $('preview');
  const docName = $('docName');
  const wordCount = $('wordCount');
  const charCount = $('charCount');
  const lineCount = $('lineCount');
  const tplMenu = $('tplMenu');
  const exportMenu = $('exportMenu');
  const btnImport = $('btnImport');
  const importInput = $('importInput');
  const headingSelect = $('headingSelect');
  const tableModal = $('tableModal');
  const mathModal = $('mathModal');
  const mathInput = $('mathInput');
  const mathPreview = $('mathPreview');
  const editorArea = $('editorArea');
  const editorPane = $('editorPane');
  const previewPane = $('previewPane');
  const btnTogglePreview = $('btnTogglePreview');

  let currentFile = null;
  let previewVisible = true;

  // ========== Markdown 渲染 ==========
  function renderPreview() {
    const md = editor.value;
    // 先处理行内公式 $...$ 和块级公式 $$...$$
    let html = marked.parse(md);
    // 用 KaTeX 渲染公式
    html = html.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => {
      try { return katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false }); }
      catch { return `<span style="color:red">公式错误</span>`; }
    });
    html = html.replace(/\$([^\$\n]+?)\$/g, (_, tex) => {
      try { return katex.renderToString(tex.trim(), { displayMode: false, throwOnError: false }); }
      catch { return `<span style="color:red">公式错误</span>`; }
    });
    preview.innerHTML = html;
    // 代码高亮
    preview.querySelectorAll('pre code').forEach(block => {
      if (window.hljs) hljs.highlightElement(block);
    });
    updateStats();
  }

  function updateStats() {
    const text = editor.value;
    const chars = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const lines = text.split('\n').length;
    charCount.textContent = chars + ' 字符';
    wordCount.textContent = chars + ' 字';
    lineCount.textContent = lines + ' 行';
  }

  // 防抖渲染
  let renderTimer;
  editor.addEventListener('input', () => {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderPreview, 150);
  });

  // ========== 工具栏操作 ==========
  function insertText(before, after, placeholder) {
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const selected = editor.value.substring(start, end);
    const text = selected || placeholder || '';
    const replacement = before + text + (after || '');
    editor.setRangeText(replacement, start, end, 'end');
    editor.focus();
    if (!selected) {
      editor.selectionStart = start + before.length;
      editor.selectionEnd = start + before.length + text.length;
    }
    renderPreview();
  }

  function insertLineStart(prefix) {
    const start = editor.selectionStart;
    const lineStart = editor.value.lastIndexOf('\n', start - 1) + 1;
    editor.setRangeText(prefix, lineStart, lineStart, 'end');
    editor.focus();
    renderPreview();
  }

  // 工具栏按钮
  document.querySelectorAll('.tb-btn[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.action;
      switch (action) {
        case 'bold': insertText('**', '**', '粗体文字'); break;
        case 'italic': insertText('*', '*', '斜体文字'); break;
        case 'strike': insertText('~~', '~~', '删除线文字'); break;
        case 'ul': insertLineStart('- '); break;
        case 'ol': insertLineStart('1. '); break;
        case 'task': insertLineStart('- [ ] '); break;
        case 'quote': insertLineStart('> '); break;
        case 'code': insertText('\n```\n', '\n```\n', '代码'); break;
        case 'inlinecode': insertText('`', '`', 'code'); break;
        case 'link': insertText('[', '](https://)', '链接文字'); break;
        case 'image': insertText('![', '](图片URL)', '图片描述'); break;
        case 'table': tableModal.classList.add('show'); break;
        case 'math': mathModal.classList.add('show'); break;
        case 'hr': insertText('\n---\n', '', ''); break;
      }
    });
  });

  // 标题选择
  headingSelect.addEventListener('change', () => {
    const level = headingSelect.value;
    if (level) {
      const prefix = '#'.repeat(Number(level)) + ' ';
      insertLineStart(prefix);
    }
    headingSelect.value = '';
  });

  // ========== 表格插入 ==========
  $('btnInsertTable').addEventListener('click', () => {
    const rows = Number($('tableRows').value);
    const cols = Number($('tableCols').value);
    let table = '\n';
    table += '| ' + Array.from({ length: cols }, (_, i) => '列' + (i + 1)).join(' | ') + ' |\n';
    table += '| ' + Array.from({ length: cols }, () => '---').join(' | ') + ' |\n';
    for (let r = 0; r < rows - 1; r++) {
      table += '| ' + Array.from({ length: cols }, () => ' ').join(' | ') + ' |\n';
    }
    insertText(table, '', '');
    tableModal.classList.remove('show');
  });

  // ========== 公式插入 ==========
  mathInput.addEventListener('input', () => {
    try {
      katex.render(mathInput.value, mathPreview, { displayMode: true, throwOnError: false });
    } catch {
      mathPreview.innerHTML = '<span style="color:#999">输入公式查看预览</span>';
    }
  });

  document.querySelectorAll('.math-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      mathInput.value = btn.dataset.tpl;
      mathInput.dispatchEvent(new Event('input'));
    });
  });

  $('btnInsertMath').addEventListener('click', () => {
    insertText('$' + mathInput.value + '$', '', '');
    mathModal.classList.remove('show');
  });

  $('btnInsertMathBlock').addEventListener('click', () => {
    insertText('\n$$\n' + mathInput.value + '\n$$\n', '', '');
    mathModal.classList.remove('show');
  });

  // ========== 预览切换 ==========
  btnTogglePreview.addEventListener('click', () => {
    previewVisible = !previewVisible;
    previewPane.style.display = previewVisible ? 'flex' : 'none';
    $('divider').style.display = previewVisible ? 'block' : 'none';
    btnTogglePreview.style.background = previewVisible ? '' : '#4f46e5';
    btnTogglePreview.style.color = previewVisible ? '' : '#fff';
  });

  // ========== 拖拽分割线调整宽度 ==========
  let isDragging = false;
  $('divider').addEventListener('mousedown', (e) => {
    isDragging = true;
    e.preventDefault();
  });
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const rect = editorArea.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    if (pct > 20 && pct < 80) {
      editorPane.style.flex = `0 0 ${pct}%`;
      previewPane.style.flex = `0 0 ${100 - pct}%`;
    }
  });
  document.addEventListener('mouseup', () => { isDragging = false; });

  // ========== 模板 ==========
  async function loadTemplates() {
    try {
      const res = await fetch('/api/templates');
      const templates = await res.json();
      tplMenu.innerHTML = templates.map(t =>
        `<div class="dropdown-item" data-id="${t.id}">${t.name}</div>`
      ).join('');
      tplMenu.querySelectorAll('.dropdown-item').forEach(item => {
        item.addEventListener('click', async () => {
          const tpl = templates.find(t => t.id === item.dataset.id);
          if (tpl && confirm(`加载模板「${tpl.name}」将替换当前内容，确定？`)) {
            editor.value = tpl.content;
            docName.textContent = tpl.name;
            renderPreview();
          }
          tplMenu.classList.remove('show');
        });
      });
    } catch {}
  }
  loadTemplates();

  // ========== Word 导入 ==========
  btnImport.addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async () => {
    const file = importInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result.split(',')[1];
      try {
        const res = await fetch('/api/import-docx', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: base64 }),
        });
        const data = await res.json();
        if (data.error) { toast(data.error); return; }
        editor.value = data.markdown;
        docName.textContent = file.name.replace('.docx', '');
        renderPreview();
        toast('Word 文档导入成功');
      } catch (err) {
        toast('导入失败: ' + err.message);
      }
    };
    reader.readAsDataURL(file);
    importInput.value = '';
  });

  // ========== 导出 ==========
  document.querySelectorAll('#exportMenu .dropdown-item').forEach(item => {
    item.addEventListener('click', async () => {
      const fmt = item.dataset.fmt;
      if (fmt === 'md') {
        downloadFile(editor.value, (docName.textContent || 'document') + '.md', 'text/markdown');
      } else if (fmt === 'html') {
        const res = await fetch('/api/export-html', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ html: preview.innerHTML, title: docName.textContent }),
        });
        const data = await res.json();
        downloadFile(data.html, (docName.textContent || 'document') + '.html', 'text/html');
      } else if (fmt === 'pdf') {
        // 构建完整的 HTML 给 Electron 主进程渲染 PDF
        const pdfHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.21/dist/katex.min.css">
<style>
body{max-width:700px;margin:40px auto;padding:0 20px;font-family:'Microsoft YaHei',sans-serif;line-height:1.8;color:#333;font-size:14px}
h1{font-size:22px;border-bottom:2px solid #eee;padding-bottom:8px}
h2{font-size:18px;border-bottom:1px solid #eee;padding-bottom:6px}
code{background:#f5f5f5;padding:2px 6px;border-radius:3px;font-size:0.9em}
pre{background:#f8f8f8;padding:16px;border-radius:8px;overflow-x:auto}
pre code{background:none;padding:0}
blockquote{border-left:4px solid #4f46e5;padding:8px 16px;color:#666;background:#f9f9f9;margin:0 0 12px}
table{border-collapse:collapse;width:100%;margin:12px 0}
th,td{border:1px solid #ddd;padding:8px 12px;text-align:left}
th{background:#f5f5f5}
img{max-width:100%}
</style></head><body>${preview.innerHTML}</body></html>`;
        if (window.electronAPI) {
          const result = await window.electronAPI.exportPDF(pdfHtml);
          if (result.ok) toast('PDF 已保存: ' + result.path);
          else toast('PDF 导出取消');
        } else {
          toast('PDF 导出需要在桌面应用中使用');
        }
      }
      exportMenu.classList.remove('show');
    });
  });

  function downloadFile(content, filename, type) {
    const blob = new Blob([content], { type });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
    toast('已下载: ' + filename);
  }

  // ========== 下拉菜单 ==========
  document.querySelectorAll('.dropdown').forEach(dd => {
    const btn = dd.querySelector('.btn');
    const menu = dd.querySelector('.dropdown-menu');
    if (!btn || !menu) return;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.dropdown-menu').forEach(m => m.classList.remove('show'));
      menu.classList.toggle('show');
    });
  });
  document.addEventListener('click', () => {
    document.querySelectorAll('.dropdown-menu').forEach(m => m.classList.remove('show'));
  });

  // ========== 弹窗外点击关闭 ==========
  [tableModal, mathModal].forEach(modal => {
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('show'); });
  });

  // ========== 快捷键 ==========
  editor.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
      if (e.key === 'b') { e.preventDefault(); insertText('**', '**', '粗体文字'); }
      if (e.key === 'i') { e.preventDefault(); insertText('*', '*', '斜体文字'); }
      if (e.key === 'k') { e.preventDefault(); insertText('[', '](https://)', '链接文字'); }
    }
    // Tab 缩进
    if (e.key === 'Tab') {
      e.preventDefault();
      insertText('  ', '', '');
    }
  });

  // ========== Toast ==========
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2000);
  }

  // ========== 初始化 ==========
  renderPreview();
})();
