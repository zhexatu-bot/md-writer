# Markdown 写作台 / Markdown Writer

不会 Markdown 语法？没关系。

之前有人不懂 Markdown，花钱找人把 Word 文档转成 Markdown 格式。其实根本不需要学语法，也不需要花钱。

这个工具让你像用 Word 一样写 Markdown：工具栏点按钮加格式，右边实时预览，一键导出 PDF/HTML/Word。

Don't know Markdown syntax? No problem.

Some people pay others to convert Word documents to Markdown. You don't need to learn syntax or spend money.

This tool lets you write Markdown like using Word: toolbar buttons for formatting, real-time preview, one-click export to PDF/HTML/Word.

---

## 功能 / Features

**工具栏插入格式 / Toolbar Formatting**: 加粗、斜体、标题、列表、引用、代码块、表格、公式、图片、链接，点按钮就能插入，不需要记任何语法。

Bold, italic, headings, lists, quotes, code blocks, tables, formulas, images, links — click buttons to insert, no syntax memorization needed.

**实时预览 / Live Preview**: 左边写 Markdown，右边实时渲染，支持代码高亮、公式渲染（KaTeX）、表格样式。

Write Markdown on the left, real-time rendering on the right. Code highlighting, formula rendering (KaTeX), table styling.

**Word 导入 / Word Import**: 拖入 .docx 文件，自动转成 Markdown。标题、加粗、表格、列表全部保留。

Drag in a .docx file, auto-convert to Markdown. Headings, bold, tables, lists all preserved.

**一键导出 / One-Click Export**:
- **PDF**：内置排版，直接导出排版好的 PDF / Built-in layout, export polished PDF directly
- **HTML**：带样式的网页，可以直接发给别人 / Styled webpage, share directly
- **Markdown**：纯文本 .md 文件 / Plain .md file

**内置模板 / Built-in Templates**: 学术论文、实验报告、课程笔记、周报、简历、博客、README，选模板直接填内容。

Academic paper, lab report, course notes, weekly report, resume, blog, README — pick a template and fill in content.

**公式支持 / Formula Support**: 点按钮选公式模板（分数、积分、矩阵等），填入数字即可。支持 LaTeX 语法。

Click buttons to insert formula templates (fractions, integrals, matrices etc.). Fill in numbers. Supports LaTeX syntax.

**表格可视化 / Visual Table Insertion**: 选行列数，自动生成 Markdown 表格，不用记语法。

Select rows and columns, auto-generate Markdown table. No syntax needed.

**图片拖入 / Drag & Drop Images**: 拖入图片自动保存到本地，自动插入 Markdown 引用。

Drag in images, auto-save locally, auto-insert Markdown reference.

## 优势 / Why This Tool

**零学习成本 / Zero Learning Curve**: 不需要学 Markdown 语法，工具栏按钮覆盖所有常用格式。不会 Markdown 的人也能直接用。

No need to learn Markdown syntax. Toolbar covers all common formats. Anyone can use it immediately.

**所见即所得 / WYSIWYG**: 右边实时预览，写的时候就能看到最终效果。

Real-time preview on the right. See the final result while writing.

**Word 双向转换 / Word Import & Export**: Word 转 Markdown，Markdown 转 HTML/PDF。不用手动复制粘贴。

Word to Markdown, Markdown to HTML/PDF. No manual copy-paste.

**本地运行 / Local**: 所有操作在自己电脑上，不联网，不上传。

All operations run locally. No internet, no upload.

## 安装 / Installation

从 [Releases](../../releases) 下载安装包，双击安装即可。

Download from [Releases](../../releases), double-click to install.

源码运行 / Run from source:

```bash
npm install
npm start
```

## 技术栈 / Tech Stack

- Electron 桌面框架 / Desktop framework
- Express 本地 API / Local API
- marked（Markdown 解析） / Markdown parser
- mammoth（Word 导入） / Word import
- KaTeX（公式渲染） / Formula rendering
- highlight.js（代码高亮） / Code highlighting

## 联系方式 / Contact

- GitHub: [zhexatu-bot](https://github.com/zhexatu-bot)
- WeChat: matlabpython888
