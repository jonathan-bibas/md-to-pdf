import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { PdfSettings } from '../config/settings';

// Read CSS file content
function readCssFile(filePath: string): string {
    try {
        return fs.readFileSync(filePath, 'utf-8');
    } catch (error) {
        console.error(`Failed to read CSS file: ${filePath}`, error);
        return '';
    }
}

// Get the theme CSS based on settings
export function getThemeCss(settings: PdfSettings, extensionPath: string): string {
    let css = '';

    if (settings.theme === 'custom' && settings.customCss) {
        // Load custom CSS from user-specified path
        const customPath = settings.customCss.startsWith('/')
            ? settings.customCss
            : path.join(vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || '', settings.customCss);
        css = readCssFile(customPath);
    } else {
        // Load built-in theme
        const themeName = settings.theme === 'dark' ? 'default-dark.css' : 'default-light.css';
        const themePath = path.join(extensionPath, 'dist', 'themes', themeName);

        // Fallback to source path during development
        const devThemePath = path.join(extensionPath, 'src', 'themes', themeName);

        if (fs.existsSync(themePath)) {
            css = readCssFile(themePath);
        } else if (fs.existsSync(devThemePath)) {
            css = readCssFile(devThemePath);
        }
    }

    // Add custom CSS variables for user settings
    const customVars = `
        :root {
            --font-family: ${settings.fontFamily};
            --font-size: ${settings.fontSize}px;
        }
    `;

    return customVars + css;
}

// Get highlight.js CSS for syntax highlighting
export function getHighlightJsCss(isDark: boolean): string {
    // Embedded minimal highlight.js theme
    if (isDark) {
        return `
            .hljs{background:#1e293b;color:#e2e8f0}
            .hljs-keyword,.hljs-selector-tag,.hljs-built_in{color:#c084fc}
            .hljs-string,.hljs-attr{color:#4ade80}
            .hljs-comment{color:#64748b;font-style:italic}
            .hljs-number,.hljs-literal{color:#f87171}
            .hljs-function,.hljs-title{color:#60a5fa}
            .hljs-variable,.hljs-template-variable{color:#fb923c}
        `;
    }
    return `
        .hljs{background:#f8fafc;color:#1e293b}
        .hljs-keyword,.hljs-selector-tag,.hljs-built_in{color:#7c3aed}
        .hljs-string,.hljs-attr{color:#059669}
        .hljs-comment{color:#64748b;font-style:italic}
        .hljs-number,.hljs-literal{color:#dc2626}
        .hljs-function,.hljs-title{color:#2563eb}
        .hljs-variable,.hljs-template-variable{color:#ea580c}
    `;
}
