import * as vscode from 'vscode';
import { PreviewPanel } from '../preview/PreviewPanel';

export async function showPreview(
    context: vscode.ExtensionContext,
    uri?: vscode.Uri
): Promise<void> {
    // Get the document to preview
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
        vscode.window.showWarningMessage('Please open a Markdown file to preview.');
        return;
    }

    // Show the preview panel
    PreviewPanel.createOrShow(context, document);
}
