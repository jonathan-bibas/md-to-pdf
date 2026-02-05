import * as vscode from 'vscode';
import * as path from 'path';
import { generatePreviewHtml } from './previewHtml';
import { getSettings } from '../config/settings';
import { exportPdf } from '../commands/exportPdf';

export class PreviewPanel {
    public static currentPanel: PreviewPanel | undefined;
    public static readonly viewType = 'mdPdfPreview';

    private readonly _panel: vscode.WebviewPanel;
    private readonly _extensionPath: string;
    private _document: vscode.TextDocument;
    private _disposables: vscode.Disposable[] = [];

    private constructor(
        panel: vscode.WebviewPanel,
        extensionPath: string,
        document: vscode.TextDocument
    ) {
        this._panel = panel;
        this._extensionPath = extensionPath;
        this._document = document;

        // Set initial content
        this._update();

        // Listen for panel disposal
        this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

        // Listen for view state changes
        this._panel.onDidChangeViewState(
            () => {
                if (this._panel.visible) {
                    this._update();
                }
            },
            null,
            this._disposables
        );

        // Listen for document changes
        vscode.workspace.onDidChangeTextDocument(
            (e) => {
                if (e.document.uri.toString() === this._document.uri.toString()) {
                    this._update();
                }
            },
            null,
            this._disposables
        );

        // Listen for document save
        vscode.workspace.onDidSaveTextDocument(
            (doc) => {
                if (doc.uri.toString() === this._document.uri.toString()) {
                    this._update();
                }
            },
            null,
            this._disposables
        );

        // Handle messages from the webview
        this._panel.webview.onDidReceiveMessage(
            async (message) => {
                switch (message.command) {
                    case 'exportPdf':
                        await exportPdf(
                            { extensionPath: this._extensionPath } as vscode.ExtensionContext,
                            this._document.uri
                        );
                        break;
                }
            },
            null,
            this._disposables
        );
    }

    public static createOrShow(extensionContext: vscode.ExtensionContext, document: vscode.TextDocument): void {
        const column = vscode.ViewColumn.Beside;

        // If panel exists, show it
        if (PreviewPanel.currentPanel) {
            PreviewPanel.currentPanel._document = document;
            PreviewPanel.currentPanel._panel.reveal(column);
            PreviewPanel.currentPanel._update();
            return;
        }

        // Create new panel
        const panel = vscode.window.createWebviewPanel(
            PreviewPanel.viewType,
            'Markdown Preview',
            column,
            {
                enableScripts: true,
                retainContextWhenHidden: true,
                localResourceRoots: [
                    vscode.Uri.file(path.join(extensionContext.extensionPath, 'src')),
                    vscode.Uri.file(path.join(extensionContext.extensionPath, 'dist')),
                    vscode.Uri.file(path.join(extensionContext.extensionPath, 'media')),
                ]
            }
        );

        PreviewPanel.currentPanel = new PreviewPanel(
            panel,
            extensionContext.extensionPath,
            document
        );
    }

    public dispose(): void {
        PreviewPanel.currentPanel = undefined;

        this._panel.dispose();

        while (this._disposables.length) {
            const disposable = this._disposables.pop();
            if (disposable) {
                disposable.dispose();
            }
        }
    }

    private _update(): void {
        const webview = this._panel.webview;
        const settings = getSettings();

        // Update panel title
        this._panel.title = `Preview: ${path.basename(this._document.fileName)}`;

        // Generate HTML content
        const html = generatePreviewHtml({
            markdown: this._document.getText(),
            settings,
            extensionPath: this._extensionPath,
            cspSource: webview.cspSource,
            baseUri: webview.asWebviewUri(vscode.Uri.file(this._extensionPath)).toString(),
        });

        webview.html = html;
    }
}
