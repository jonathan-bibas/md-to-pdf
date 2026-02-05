# MD to PDF

[![VS Code](https://img.shields.io/badge/VS%20Code-Extension-007ACC?logo=visual-studio-code)](https://code.visualstudio.com/)
[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/jonathan-bibas/md-to-pdf)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

A VS Code extension that converts Markdown files to beautifully styled PDFs with live preview.

## Features

- **Live Preview** - Real-time PDF preview panel inside VS Code
- **Themes** - Built-in light and dark themes, plus custom CSS support
- **Syntax Highlighting** - Code blocks rendered with highlight.js
- **Mermaid Diagrams** - Flowcharts, sequence diagrams, quadrant charts, and 20+ diagram types
- **KaTeX Math** - Inline and block mathematical equations
- **Extended Markdown** - Tables, task lists, footnotes
- **Customizable** - Fonts, margins, page size, headers, footers

## Quick Start

### Export to PDF

1. Open a `.md` file
2. `Cmd+Shift+P` (Mac) / `Ctrl+Shift+P` (Windows/Linux)
3. Run **"Markdown PDF: Export to PDF"**
4. Choose where to save

### Preview

1. Open a `.md` file
2. `Cmd+Shift+P` / `Ctrl+Shift+P`
3. Run **"Markdown PDF: Show Preview"**
4. Click **Export PDF** in the preview when ready

You can also **right-click** in the editor or use the **icons in the editor title bar**.

## Supported Markdown

### Basic Formatting

```markdown
**bold** *italic* `code` ~~strikethrough~~
```

### Code Blocks

Syntax highlighting for JavaScript, Python, TypeScript, Java, C++, Go, Rust, and many more.

~~~markdown
```javascript
function hello() {
    console.log("Hello World!");
}
```
~~~

### Tables

```markdown
| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Data 1   | Data 2   | Data 3   |
```

### Task Lists

```markdown
- [x] Completed task
- [ ] Pending task
```

### Footnotes

```markdown
Here is a statement[^1].

[^1]: This is the footnote text.
```

### KaTeX Math

Inline: `$E = mc^2$`

Block:
```markdown
$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$
```

### Mermaid Diagrams

All Mermaid v10 diagram types are supported:

| Category | Types |
|----------|-------|
| **Flow** | `flowchart`, `graph` |
| **Sequence** | `sequenceDiagram`, `zenuml` |
| **Class & State** | `classDiagram`, `stateDiagram` |
| **Data** | `erDiagram`, `requirementDiagram` |
| **Charts** | `pie`, `quadrantChart`, `xychart-beta`, `sankey-beta` |
| **Project** | `gantt`, `timeline`, `journey` |
| **Architecture** | `C4Context`, `C4Container`, `C4Component`, `C4Deployment` |
| **Other** | `gitGraph`, `mindmap`, `block-beta`, `packet-beta` |

Example:

~~~markdown
```mermaid
quadrantChart
    title Risk Matrix
    x-axis Low probability --> High probability
    y-axis Low impact --> High impact
    quadrant-1 Monitor closely
    quadrant-2 Mitigate as priority
    quadrant-3 Accept
    quadrant-4 Plan mitigation
    Risk A: [0.25, 0.85]
    Risk B: [0.70, 0.50]
```
~~~

## Configuration

Open Settings (`Cmd+,` / `Ctrl+,`) and search for **"Markdown PDF"**.

| Setting | Default | Description |
|---------|---------|-------------|
| `mdPdf.theme` | `light` | `light`, `dark`, or `custom` |
| `mdPdf.customCss` | - | Path to a custom CSS file |
| `mdPdf.fontSize` | `14` | Base font size (px) |
| `mdPdf.fontFamily` | `Georgia, serif` | Body font family |
| `mdPdf.pageSize` | `A4` | `A4`, `Letter`, `Legal`, `A3`, `A5` |
| `mdPdf.marginTop` | `20mm` | Top margin |
| `mdPdf.marginBottom` | `20mm` | Bottom margin |
| `mdPdf.marginLeft` | `15mm` | Left margin |
| `mdPdf.marginRight` | `15mm` | Right margin |
| `mdPdf.headerTemplate` | - | HTML template for page header |
| `mdPdf.footerTemplate` | Page numbers | HTML template for page footer |
| `mdPdf.displayHeaderFooter` | `true` | Show header and footer |

### Custom CSS

1. Create a CSS file (e.g., `my-theme.css`)
2. Set `mdPdf.theme` to `custom`
3. Set `mdPdf.customCss` to the file path

```css
body {
    font-family: 'Helvetica Neue', sans-serif;
    color: #333;
}

h1 {
    color: #0066cc;
    border-bottom: 2px solid #0066cc;
}
```

### Header/Footer Templates

Use HTML with these special CSS classes:

| Class | Value |
|-------|-------|
| `pageNumber` | Current page number |
| `totalPages` | Total page count |
| `title` | Document title |
| `date` | Current date |

```html
<div style="font-size: 10px; width: 100%; text-align: center;">
    <span class="title"></span> - Page <span class="pageNumber"></span> of <span class="totalPages"></span>
</div>
```

## Requirements

- **VS Code** 1.85.0+
- **Google Chrome** or **Microsoft Edge** (used by Puppeteer for PDF rendering)

## Development

```bash
git clone https://github.com/jonathan-bibas/md-to-pdf.git
cd md-to-pdf
npm install
npm run compile
```

Press `F5` in VS Code to launch the extension in debug mode.

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Failed to export PDF" | Make sure Chrome or Edge is installed. Try closing other Chrome instances. |
| Preview not updating | Save the file (`Cmd+S` / `Ctrl+S`) to refresh. |
| Mermaid not rendering | Check your syntax at [mermaid.live](https://mermaid.live). |

## License

MIT
