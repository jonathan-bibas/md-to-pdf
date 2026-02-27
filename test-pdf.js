#!/usr/bin/env node
/**
 * Standalone test script — reproduces the extension's PDF pipeline
 * without the VS Code dependency.
 *
 * Usage: node test-pdf.js <input.md> [output.pdf]
 */

const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer');

// ── Re-use compiled modules that have no vscode dependency ──────────
const { renderMarkdown, processMermaidBlocks, processKatexBlocks } = require('./dist/markdown/parser');

// ── Settings (mirrors getSettings defaults) ─────────────────────────
const settings = {
    theme: 'light',
    fontSize: 14,
    fontFamily: "Georgia, 'Times New Roman', serif",
    pageSize: 'A4',
    marginTop: '20mm',
    marginBottom: '20mm',
    marginLeft: '15mm',
    marginRight: '15mm',
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:10px;width:100%;text-align:center;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
};

// ── Page dimensions (mirrors getPageDimensions) ─────────────────────
const PAGE_SIZES = {
    A4:     { width: '210mm', height: '297mm' },
    Letter: { width: '8.5in', height: '11in' },
    Legal:  { width: '8.5in', height: '14in' },
    A3:     { width: '297mm', height: '420mm' },
    A5:     { width: '148mm', height: '210mm' },
};

// ── Build HTML (mirrors generatePdfHtml) ────────────────────────────
function buildHtml(markdown) {
    let html = renderMarkdown(markdown);
    const mermaidResult = processMermaidBlocks(html);
    const katexResult   = processKatexBlocks(mermaidResult.html);
    html = katexResult.html;

    const themePath = path.join(__dirname, 'dist', 'themes',
        settings.theme === 'dark' ? 'default-dark.css' : 'default-light.css');
    const themeCss = fs.readFileSync(themePath, 'utf-8');
    const isDark = settings.theme === 'dark';

    const hljsCss = isDark
        ? `.hljs{background:#1e293b;color:#e2e8f0}`
        : `.hljs{background:#f8fafc;color:#1e293b}`;

    const customVars = `
        :root {
            --font-family: ${settings.fontFamily};
            --font-size: ${settings.fontSize}px;
        }`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>PDF Export</title>
    <style>
        ${hljsCss}
        ${customVars}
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

// ── Generate PDF (mirrors createPdf + scaling logic) ────────────────
async function generatePdf(htmlContent, outputPath) {
    const possiblePaths = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        process.env.CHROME_PATH,
    ].filter(Boolean);

    let executablePath;
    for (const p of possiblePaths) {
        if (p && fs.existsSync(p)) { executablePath = p; break; }
    }

    const browser = await puppeteer.launch({
        headless: true,
        executablePath,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
        const page = await browser.newPage();
        await page.setContent(htmlContent, {
            waitUntil: 'networkidle0',
            timeout: 30000,
        });

        // Wait for Mermaid / KaTeX rendering
        await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 1000)));

        // Scale down oversized Mermaid diagrams
        const dimensions = PAGE_SIZES[settings.pageSize] || PAGE_SIZES.A4;
        await page.evaluate((pageH, mTop, mBottom) => {
            function px(v) {
                const n = parseFloat(v);
                if (v.includes('in')) return n * 96;
                if (v.includes('cm')) return n * 37.7953;
                return n * 3.7795; // mm
            }
            const avail = px(pageH) - px(mTop) - px(mBottom);
            document.querySelectorAll('.mermaid').forEach(c => {
                const svg = c.querySelector('svg');
                if (!svg) return;
                const h = svg.getBoundingClientRect().height;
                if (h > avail * 0.95) {
                    const s = (avail * 0.9) / h;
                    svg.style.transform = `scale(${s})`;
                    svg.style.transformOrigin = 'top center';
                    c.style.height = `${h * s + 20}px`;
                    c.style.overflow = 'visible';
                }
            });
        }, dimensions.height, settings.marginTop, settings.marginBottom);

        await page.pdf({
            path: outputPath,
            format: settings.pageSize,
            margin: {
                top: settings.marginTop,
                bottom: settings.marginBottom,
                left: settings.marginLeft,
                right: settings.marginRight,
            },
            printBackground: true,
            displayHeaderFooter: settings.displayHeaderFooter,
            headerTemplate: settings.headerTemplate,
            footerTemplate: settings.footerTemplate,
        });

        console.log(`PDF generated: ${outputPath}`);
    } finally {
        await browser.close();
    }
}

// ── Main ────────────────────────────────────────────────────────────
(async () => {
    const inputFile  = process.argv[2];
    if (!inputFile) {
        console.error('Usage: node test-pdf.js <input.md> [output.pdf]');
        process.exit(1);
    }

    const outputFile = process.argv[3]
        || inputFile.replace(/\.md$/i, '.pdf');

    const md   = fs.readFileSync(inputFile, 'utf-8');
    const html = buildHtml(md);

    await generatePdf(html, outputFile);
})();
