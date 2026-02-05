import * as vscode from 'vscode';

export interface PdfSettings {
    theme: 'light' | 'dark' | 'custom';
    customCss: string;
    fontSize: number;
    fontFamily: string;
    pageSize: 'A4' | 'Letter' | 'Legal' | 'A3' | 'A5';
    marginTop: string;
    marginBottom: string;
    marginLeft: string;
    marginRight: string;
    headerTemplate: string;
    footerTemplate: string;
    displayHeaderFooter: boolean;
}

export function getSettings(): PdfSettings {
    const config = vscode.workspace.getConfiguration('mdPdf');

    return {
        theme: config.get<'light' | 'dark' | 'custom'>('theme', 'light'),
        customCss: config.get<string>('customCss', ''),
        fontSize: config.get<number>('fontSize', 14),
        fontFamily: config.get<string>('fontFamily', "Georgia, 'Times New Roman', serif"),
        pageSize: config.get<'A4' | 'Letter' | 'Legal' | 'A3' | 'A5'>('pageSize', 'A4'),
        marginTop: config.get<string>('marginTop', '20mm'),
        marginBottom: config.get<string>('marginBottom', '20mm'),
        marginLeft: config.get<string>('marginLeft', '15mm'),
        marginRight: config.get<string>('marginRight', '15mm'),
        headerTemplate: config.get<string>('headerTemplate', ''),
        footerTemplate: config.get<string>('footerTemplate', '<div style="font-size: 10px; width: 100%; text-align: center;"><span class="pageNumber"></span> / <span class="totalPages"></span></div>'),
        displayHeaderFooter: config.get<boolean>('displayHeaderFooter', true),
    };
}

export function getPageDimensions(pageSize: string): { width: string; height: string } {
    const sizes: Record<string, { width: string; height: string }> = {
        'A4': { width: '210mm', height: '297mm' },
        'Letter': { width: '8.5in', height: '11in' },
        'Legal': { width: '8.5in', height: '14in' },
        'A3': { width: '297mm', height: '420mm' },
        'A5': { width: '148mm', height: '210mm' },
    };
    return sizes[pageSize] || sizes['A4'];
}
