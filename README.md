# MD to PDF

Convert Markdown files to beautifully styled PDFs with live preview.

## Features

- **Live Preview** - See your PDF before exporting
- **Beautiful Themes** - Light and dark themes included
- **Syntax Highlighting** - Code blocks with color highlighting
- **Extended Markdown** - Tables, task lists, footnotes, Mermaid diagrams, KaTeX math
- **Customizable** - Fonts, margins, page size, headers/footers

---

## Simple Guide

### Export to PDF

1. Open a `.md` file
2. Press `Cmd+Shift+P` (Mac) or `Ctrl+Shift+P` (Windows/Linux)
3. Type **"Markdown PDF: Export to PDF"**
4. Choose where to save your PDF
5. Done!

### Preview Before Export

1. Open a `.md` file
2. Press `Cmd+Shift+P` / `Ctrl+Shift+P`
3. Type **"Markdown PDF: Show Preview"**
4. A preview panel opens on the right
5. Click **"Export PDF"** button in the preview when ready

### Quick Access

You can also:
- **Right-click** in the editor → "Export to PDF" or "Show Preview"
- Click the **icons** in the editor title bar (top right)

---

## Advanced Guide

### Supported Markdown Features

#### Basic Formatting
```markdown
**bold** *italic* `code` ~~strikethrough~~
```

#### Code Blocks with Syntax Highlighting
~~~markdown
```javascript
function hello() {
    console.log("Hello World!");
}
```
~~~

Supports: JavaScript, Python, TypeScript, Java, C++, Go, Rust, and many more.

#### Tables
```markdown
| Column 1 | Column 2 | Column 3 |
|----------|----------|----------|
| Data 1   | Data 2   | Data 3   |
```

#### Task Lists
```markdown
- [x] Completed task
- [ ] Pending task
```

#### Footnotes
```markdown
Here is a statement[^1].

[^1]: This is the footnote text.
```

#### Mermaid Diagrams
~~~markdown
```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[OK]
    B -->|No| D[Cancel]
```
~~~

#### KaTeX Math Equations

Inline math:
```markdown
The formula $E = mc^2$ is famous.
```

Block math:
```markdown
$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$
```

---

### Configuration Options

Open Settings (`Cmd+,` / `Ctrl+,`) and search for "Markdown PDF".

| Setting | Default | Description |
|---------|---------|-------------|
| `mdPdf.theme` | `light` | Theme: `light`, `dark`, or `custom` |
| `mdPdf.customCss` | - | Path to custom CSS file |
| `mdPdf.fontSize` | `14` | Base font size in pixels |
| `mdPdf.fontFamily` | `Georgia, serif` | Font family for body text |
| `mdPdf.pageSize` | `A4` | Page size: `A4`, `Letter`, `Legal`, `A3`, `A5` |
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
3. Set `mdPdf.customCss` to the path of your CSS file

Example custom CSS:
```css
body {
    font-family: 'Helvetica Neue', sans-serif;
    font-size: 16px;
    color: #333;
}

h1 {
    color: #0066cc;
    border-bottom: 2px solid #0066cc;
}

code {
    background-color: #f5f5f5;
    padding: 2px 6px;
    border-radius: 4px;
}
```

### Header/Footer Templates

Use HTML with special CSS classes:

```html
<div style="font-size: 10px; width: 100%; text-align: center;">
    <span class="title"></span> - Page <span class="pageNumber"></span> of <span class="totalPages"></span>
</div>
```

Available classes:
- `pageNumber` - Current page number
- `totalPages` - Total page count
- `title` - Document title
- `url` - Document URL
- `date` - Current date

---

### Keyboard Shortcuts

You can add custom keyboard shortcuts in VS Code:

1. Open Keyboard Shortcuts (`Cmd+K Cmd+S` / `Ctrl+K Ctrl+S`)
2. Search for "Markdown PDF"
3. Click the + icon to add a shortcut

Suggested shortcuts:
- `Cmd+Shift+E` / `Ctrl+Shift+E` → Export to PDF
- `Cmd+Shift+V` / `Ctrl+Shift+V` → Show Preview

---

### Requirements

- **Google Chrome** or **Microsoft Edge** must be installed (used for PDF generation)

---

## Troubleshooting

### "Failed to export PDF"
- Make sure Google Chrome or Microsoft Edge is installed
- Try closing other Chrome instances

### Preview not updating
- Save the file (`Cmd+S` / `Ctrl+S`) to refresh the preview

### Mermaid diagrams not rendering
- Wait a few seconds for the diagram to load
- Check your Mermaid syntax at [mermaid.live](https://mermaid.live)

---

## License

MIT

---

**Enjoy converting your Markdown to beautiful PDFs!**
