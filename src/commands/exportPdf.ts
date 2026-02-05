import * as vscode from 'vscode';
import * as fs from 'fs';
import { generatePdfWithDialog } from '../pdf/generator';

export async function exportPdf(
    context: vscode.ExtensionContext,
    uri?: vscode.Uri
): Promise<void> {
    // Get the document to export
    let document: vscode.TextDocument | undefined;

    if (uri) {
        // URI provided (from context menu or programmatic call)
        try {
            document = await vscode.workspace.openTextDocument(uri);
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to open file: ${uri.fsPath}`);
            return;
        }
    } else {
        // No URI - use active editor
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showWarningMessage('No Markdown file is currently open.');
            return;
        }
        document = editor.document;
    }

    // Verify it's a markdown file
    if (document.languageId !== 'markdown' && !document.fileName.endsWith('.md')) {
        vscode.window.showWarningMessage('Please open a Markdown file to export to PDF.');
        return;
    }

    // Get markdown content
    const markdownContent = document.getText();

    if (!markdownContent.trim()) {
        vscode.window.showWarningMessage('The Markdown file is empty.');
        return;
    }

    // Generate PDF
    const result = await generatePdfWithDialog(
        markdownContent,
        document.fileName,
        context.extensionPath
    );

    if (result.success && result.outputPath) {
        const openAction = await vscode.window.showInformationMessage(
            `PDF exported successfully: ${result.outputPath}`,
            'Open PDF',
            'Open Folder'
        );

        if (openAction === 'Open PDF') {
            // Open the PDF file
            vscode.env.openExternal(vscode.Uri.file(result.outputPath));
        } else if (openAction === 'Open Folder') {
            // Open the containing folder
            const folderUri = vscode.Uri.file(require('path').dirname(result.outputPath));
            vscode.env.openExternal(folderUri);
        }
    } else if (result.error && result.error !== 'Export cancelled') {
        vscode.window.showErrorMessage(`Failed to export PDF: ${result.error}`);
    }
}
