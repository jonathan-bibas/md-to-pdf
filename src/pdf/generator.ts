import * as vscode from 'vscode';
import * as path from 'path';
import puppeteer, { Browser } from 'puppeteer';
import { generatePdfHtml } from '../preview/previewHtml';
import { getSettings, getPageDimensions } from '../config/settings';
import { getPdfOptions } from './options';

export interface GeneratePdfResult {
    success: boolean;
    outputPath?: string;
    error?: string;
}

async function createPdf(html: string, outputPath: string): Promise<void> {
    const settings = getSettings();
    let browser: Browser | undefined;

    // Find Chrome executable
    const possiblePaths = [
        '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
        '/Applications/Chromium.app/Contents/MacOS/Chromium',
        '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
        process.env.CHROME_PATH,
    ].filter(Boolean);

    let executablePath: string | undefined;
    for (const p of possiblePaths) {
        if (p && require('fs').existsSync(p)) {
            executablePath = p;
            break;
        }
    }

    try {
        browser = await puppeteer.launch({
            headless: true,
            executablePath,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        const page = await browser.newPage();

        await page.setContent(html, {
            waitUntil: 'networkidle0',
            timeout: 30000,
        });

        // Wait for JS rendering (Mermaid, KaTeX)
        await page.evaluate(() => {
            return new Promise<void>((resolve) => {
                setTimeout(resolve, 1000);
            });
        });

        // Scale down oversized Mermaid diagrams to fit within a single page
        const dimensions = getPageDimensions(settings.pageSize);
        await page.evaluate((pageHeightStr: string, marginTopStr: string, marginBottomStr: string) => {
            function parseToPixels(value: string): number {
                const num = parseFloat(value);
                if (value.includes('in')) { return num * 96; }
                if (value.includes('cm')) { return num * 37.7953; }
                return num * 3.7795; // mm
            }

            const availableHeight = parseToPixels(pageHeightStr) - parseToPixels(marginTopStr) - parseToPixels(marginBottomStr);

            document.querySelectorAll('.mermaid').forEach(container => {
                const svg = container.querySelector('svg');
                if (!svg) { return; }

                const svgHeight = svg.getBoundingClientRect().height;
                if (svgHeight > availableHeight * 0.95) {
                    const scale = (availableHeight * 0.9) / svgHeight;
                    svg.style.transform = `scale(${scale})`;
                    svg.style.transformOrigin = 'top center';
                    (container as HTMLElement).style.height = `${svgHeight * scale + 20}px`;
                    (container as HTMLElement).style.overflow = 'visible';
                }
            });
        }, dimensions.height, settings.marginTop, settings.marginBottom);

        const pdfOptions = getPdfOptions(settings);
        await page.pdf({
            path: outputPath,
            ...pdfOptions,
        });
    } finally {
        if (browser) {
            await browser.close();
        }
    }
}

export async function generatePdf(
    markdownContent: string,
    sourceFilePath: string,
    extensionPath: string
): Promise<GeneratePdfResult> {
    const settings = getSettings();

    // Generate HTML from markdown
    const html = generatePdfHtml({
        markdown: markdownContent,
        settings,
        extensionPath,
    });

    // Determine output path
    const sourceDir = path.dirname(sourceFilePath);
    const sourceName = path.basename(sourceFilePath, path.extname(sourceFilePath));
    const outputPath = path.join(sourceDir, `${sourceName}.pdf`);

    try {
        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'Generating PDF...',
                cancellable: false,
            },
            async (progress) => {
                progress.report({ message: 'Launching browser...' });
                await createPdf(html, outputPath);
                progress.report({ message: 'Done!' });
            }
        );

        return {
            success: true,
            outputPath,
        };
    } catch (error: unknown) {
        console.error('PDF generation error:', error);
        let errorMessage: string;
        if (error instanceof Error) {
            errorMessage = error.message;
        } else if (typeof error === 'object' && error !== null) {
            errorMessage = JSON.stringify(error, null, 2);
        } else {
            errorMessage = String(error);
        }
        return {
            success: false,
            error: errorMessage,
        };
    }
}

export async function generatePdfWithDialog(
    markdownContent: string,
    sourceFilePath: string,
    extensionPath: string
): Promise<GeneratePdfResult> {
    // Ask user where to save
    const sourceDir = path.dirname(sourceFilePath);
    const sourceName = path.basename(sourceFilePath, path.extname(sourceFilePath));

    const saveUri = await vscode.window.showSaveDialog({
        defaultUri: vscode.Uri.file(path.join(sourceDir, `${sourceName}.pdf`)),
        filters: {
            'PDF Files': ['pdf'],
        },
        title: 'Save PDF As',
    });

    if (!saveUri) {
        return {
            success: false,
            error: 'Export cancelled',
        };
    }

    const settings = getSettings();

    // Generate HTML from markdown
    const html = generatePdfHtml({
        markdown: markdownContent,
        settings,
        extensionPath,
    });

    try {
        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: 'Generating PDF...',
                cancellable: false,
            },
            async (progress) => {
                progress.report({ message: 'Launching browser...' });
                await createPdf(html, saveUri.fsPath);
                progress.report({ message: 'Done!' });
            }
        );

        return {
            success: true,
            outputPath: saveUri.fsPath,
        };
    } catch (error: unknown) {
        console.error('PDF generation error:', error);
        let errorMessage: string;
        if (error instanceof Error) {
            errorMessage = error.message;
        } else if (typeof error === 'object' && error !== null) {
            errorMessage = JSON.stringify(error, null, 2);
        } else {
            errorMessage = String(error);
        }
        return {
            success: false,
            error: errorMessage,
        };
    }
}
