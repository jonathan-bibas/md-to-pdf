import { renderMarkdown, processMermaidBlocks, processKatexBlocks } from '../markdown/parser';
import { getThemeCss, getHighlightJsCss } from '../themes';
import { PdfSettings } from '../config/settings';

export interface PreviewOptions {
    markdown: string;
    settings: PdfSettings;
    extensionPath: string;
    cspSource: string;
    baseUri: string;
}

export function generatePreviewHtml(options: PreviewOptions): string {
    const { markdown, settings, extensionPath, cspSource, baseUri } = options;

    // Render markdown to HTML
    let html = renderMarkdown(markdown);

    // Process special blocks
    const mermaidResult = processMermaidBlocks(html);
    const katexResult = processKatexBlocks(mermaidResult.html);
    html = katexResult.html;

    // Get theme CSS
    const themeCss = getThemeCss(settings, extensionPath);
    const isDark = settings.theme === 'dark';
    const hljsCss = getHighlightJsCss(isDark);

    // Build the full HTML document
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${cspSource} 'unsafe-inline'; script-src ${cspSource} 'unsafe-inline' https://cdn.jsdelivr.net; img-src ${cspSource} https: data:; font-src ${cspSource} https:;">
    <title>Markdown Preview</title>
    <style>
        ${hljsCss}
        ${themeCss}

        /* Preview-specific styles */
        html {
            scroll-behavior: smooth;
        }

        .preview-toolbar {
            position: fixed;
            top: 10px;
            right: 10px;
            display: flex;
            gap: 8px;
            z-index: 1000;
            background: ${isDark ? '#1e293b' : '#f1f5f9'};
            padding: 8px 12px;
            border-radius: 8px;
            box-shadow: 0 2px 8px rgba(0,0,0,0.15);
        }

        .preview-toolbar button {
            background: ${isDark ? '#3b82f6' : '#2563eb'};
            color: white;
            border: none;
            padding: 6px 12px;
            border-radius: 4px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 500;
        }

        .preview-toolbar button:hover {
            background: ${isDark ? '#2563eb' : '#1d4ed8'};
        }

        .zoom-controls {
            display: flex;
            align-items: center;
            gap: 4px;
        }

        .zoom-controls button {
            width: 28px;
            padding: 6px;
        }

        .zoom-level {
            color: ${isDark ? '#e2e8f0' : '#1e293b'};
            font-size: 12px;
            min-width: 40px;
            text-align: center;
        }
    </style>
    ${katexResult.hasKatex ? `
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
    <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
    ` : ''}
    ${mermaidResult.hasMermaid ? `
    <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
    ` : ''}
</head>
<body>
    <div class="preview-toolbar">
        <div class="zoom-controls">
            <button onclick="zoomOut()" title="Zoom out">-</button>
            <span class="zoom-level" id="zoomLevel">100%</span>
            <button onclick="zoomIn()" title="Zoom in">+</button>
        </div>
        <button onclick="exportPdf()">Export PDF</button>
    </div>

    <div id="content">
        ${html}
    </div>

    <script>
        // Zoom functionality
        let currentZoom = 100;

        function updateZoom() {
            document.body.style.zoom = currentZoom + '%';
            document.getElementById('zoomLevel').textContent = currentZoom + '%';
        }

        function zoomIn() {
            if (currentZoom < 200) {
                currentZoom += 10;
                updateZoom();
            }
        }

        function zoomOut() {
            if (currentZoom > 50) {
                currentZoom -= 10;
                updateZoom();
            }
        }

        // Export PDF - sends message to VS Code
        function exportPdf() {
            const vscode = acquireVsCodeApi();
            vscode.postMessage({ command: 'exportPdf' });
        }

        ${katexResult.hasKatex ? `
        // Render KaTeX when loaded
        document.addEventListener("DOMContentLoaded", function() {
            if (typeof renderMathInElement !== 'undefined') {
                renderMathInElement(document.body, {
                    delimiters: [
                        {left: "$$", right: "$$", display: true},
                        {left: "$", right: "$", display: false}
                    ],
                    throwOnError: false
                });
            }
        });
        ` : ''}

        ${mermaidResult.hasMermaid ? `
        // Initialize Mermaid
        mermaid.initialize({
            startOnLoad: true,
            theme: '${isDark ? 'dark' : 'default'}'
        });
        ` : ''}
    </script>
</body>
</html>`;
}

export function generatePdfHtml(options: Omit<PreviewOptions, 'cspSource' | 'baseUri'>): string {
    const { markdown, settings, extensionPath } = options;

    // Render markdown to HTML
    let html = renderMarkdown(markdown);

    // Process special blocks
    const mermaidResult = processMermaidBlocks(html);
    const katexResult = processKatexBlocks(mermaidResult.html);
    html = katexResult.html;

    // Get theme CSS
    const themeCss = getThemeCss(settings, extensionPath);
    const isDark = settings.theme === 'dark';
    const hljsCss = getHighlightJsCss(isDark);

    // Build the full HTML document for PDF (no toolbar, no zoom, simpler CSP)
    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PDF Export</title>
    <style>
        ${hljsCss}
        ${themeCss}
    </style>
    ${katexResult.hasKatex ? `
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
    <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js"></script>
    ` : ''}
    ${mermaidResult.hasMermaid ? `
    <script src="https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js"></script>
    ` : ''}
</head>
<body>
    ${html}

    <script>
        ${katexResult.hasKatex ? `
        document.addEventListener("DOMContentLoaded", function() {
            if (typeof renderMathInElement !== 'undefined') {
                renderMathInElement(document.body, {
                    delimiters: [
                        {left: "$$", right: "$$", display: true},
                        {left: "$", right: "$", display: false}
                    ],
                    throwOnError: false
                });
            }
        });
        ` : ''}

        ${mermaidResult.hasMermaid ? `
        mermaid.initialize({
            startOnLoad: true,
            theme: '${isDark ? 'dark' : 'default'}'
        });
        ` : ''}
    </script>
</body>
</html>`;
}
