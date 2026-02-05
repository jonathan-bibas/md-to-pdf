import MarkdownIt from 'markdown-it';
import type Token from 'markdown-it/lib/token.mjs';
import type Renderer from 'markdown-it/lib/renderer.mjs';
import footnote from 'markdown-it-footnote';
import hljs from 'highlight.js';

// Create and configure the markdown-it instance
export function createMarkdownParser(): MarkdownIt {
    const md = new MarkdownIt({
        html: true,
        linkify: true,
        typographer: true,
        highlight: (str: string, lang: string): string => {
            if (lang && hljs.getLanguage(lang)) {
                try {
                    return `<pre class="hljs"><code>${hljs.highlight(str, { language: lang, ignoreIllegals: true }).value}</code></pre>`;
                } catch (e) {
                    console.error('Highlight.js error:', e);
                }
            }
            return `<pre class="hljs"><code>${md.utils.escapeHtml(str)}</code></pre>`;
        }
    });

    // Add footnotes plugin
    md.use(footnote);

    // Custom renderer for task lists (checkboxes)
    type RenderRule = (tokens: Token[], idx: number, options: MarkdownIt.Options, env: unknown, self: Renderer) => string;

    const defaultRender: RenderRule = md.renderer.rules.list_item_open || function(tokens: Token[], idx: number, options: MarkdownIt.Options, _env: unknown, self: Renderer) {
        return self.renderToken(tokens, idx, options);
    };

    md.renderer.rules.list_item_open = function(tokens: Token[], idx: number, options: MarkdownIt.Options, env: unknown, self: Renderer): string {
        const token = tokens[idx + 2];
        if (token && token.content) {
            const match = token.content.match(/^\[([ xX])\]/);
            if (match) {
                const checked = match[1].toLowerCase() === 'x';
                token.content = token.content.replace(/^\[([ xX])\]\s*/, '');
                return `<li class="task-list-item"><input type="checkbox" ${checked ? 'checked' : ''} disabled>`;
            }
        }
        return defaultRender(tokens, idx, options, env, self);
    };

    return md;
}

// Render markdown to HTML
export function renderMarkdown(markdown: string): string {
    const md = createMarkdownParser();
    return md.render(markdown);
}

// Process mermaid blocks - extracts them for client-side rendering
export function processMermaidBlocks(html: string): { html: string; hasMermaid: boolean } {
    const mermaidRegex = /<pre class="hljs"><code>(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|journey|gantt|pie|gitGraph|quadrantChart|requirementDiagram|mindmap|timeline|sankey-beta|xychart-beta|block-beta|packet-beta|C4Context|C4Container|C4Component|C4Deployment|zenuml)[\s\S]*?<\/code><\/pre>/gi;
    let hasMermaid = false;

    const processedHtml = html.replace(mermaidRegex, (match) => {
        hasMermaid = true;
        // Extract the mermaid code from the code block
        const codeMatch = match.match(/<code>([\s\S]*?)<\/code>/);
        if (codeMatch) {
            const mermaidCode = codeMatch[1]
                .replace(/&lt;/g, '<')
                .replace(/&gt;/g, '>')
                .replace(/&amp;/g, '&')
                .replace(/&quot;/g, '"');
            return `<div class="mermaid">${mermaidCode}</div>`;
        }
        return match;
    });

    return { html: processedHtml, hasMermaid };
}

// Process KaTeX math blocks
export function processKatexBlocks(html: string): { html: string; hasKatex: boolean } {
    let hasKatex = false;

    // Process display math: $$...$$
    let processedHtml = html.replace(/\$\$([\s\S]*?)\$\$/g, (match, math) => {
        hasKatex = true;
        return `<div class="katex-display">${math}</div>`;
    });

    // Process inline math: $...$
    processedHtml = processedHtml.replace(/\$([^\$\n]+?)\$/g, (match, math) => {
        hasKatex = true;
        return `<span class="katex-inline">${math}</span>`;
    });

    return { html: processedHtml, hasKatex };
}
