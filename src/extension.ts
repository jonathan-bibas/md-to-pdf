import * as vscode from 'vscode';
import { exportPdf } from './commands/exportPdf';
import { showPreview } from './commands/showPreview';

export function activate(context: vscode.ExtensionContext) {
    vscode.window.showInformationMessage('Markdown to PDF extension activated!');
    console.log('Markdown to PDF extension is now active');

    // Register export to PDF command
    const exportPdfCommand = vscode.commands.registerCommand(
        'mdPdf.exportPdf',
        (uri?: vscode.Uri) => exportPdf(context, uri)
    );

    // Register show preview command
    const showPreviewCommand = vscode.commands.registerCommand(
        'mdPdf.showPreview',
        (uri?: vscode.Uri) => showPreview(context, uri)
    );

    context.subscriptions.push(exportPdfCommand, showPreviewCommand);
}

export function deactivate() {
    console.log('Markdown to PDF extension is now deactivated');
}
