import * as vscode from 'vscode';

export class SidebarProvider implements vscode.WebviewViewProvider {
  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly context: vscode.ExtensionContext
  ) {}

  resolveWebviewView(webviewView: vscode.WebviewView) {
    webviewView.webview.options = { enableScripts: true };
    webviewView.webview.html = this.getHtml();

    webviewView.webview.onDidReceiveMessage((msg) => {
      if (msg.command === 'openDashboard') {
        vscode.commands.executeCommand('goserve.openDashboard');
      }
    });
  }

  private getHtml(): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: var(--vscode-font-family, system-ui);
    color: var(--vscode-foreground);
    padding: 12px;
  }
  .brand {
    display: flex; align-items: center; gap: 8px;
    margin-bottom: 16px; padding-bottom: 12px;
    border-bottom: 1px solid var(--vscode-widget-border, rgba(128,128,128,0.2));
  }
  .brand-icon {
    width: 28px; height: 28px; border-radius: 6px;
    background: rgba(0,120,212,0.12);
    display: flex; align-items: center; justify-content: center;
  }
  .brand-icon svg { width: 16px; height: 16px; stroke: var(--vscode-textLink-foreground); fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
  .brand span { font-weight: 600; font-size: 14px; }

  .open-btn {
    width: 100%; padding: 10px; border-radius: 6px; border: none; cursor: pointer;
    background: var(--vscode-button-background); color: var(--vscode-button-foreground);
    font-family: inherit; font-size: 13px; font-weight: 500; margin-bottom: 16px;
  }
  .open-btn:hover { background: var(--vscode-button-hoverBackground); }

  .info { font-size: 12px; color: var(--vscode-descriptionForeground); line-height: 1.6; }
  .info-item { display: flex; align-items: center; gap: 8px; padding: 6px 0; }
  .info-item svg { width: 14px; height: 14px; stroke: currentColor; fill: none; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
</style>
</head>
<body>
  <div class="brand">
    <div class="brand-icon">
      <svg viewBox="0 0 24 24"><path d="M15 12h5a2 2 0 0 1 0 4h-15l-3 -6h3l2 2h3l-2 -7h3z"/></svg>
    </div>
    <span>GoServe</span>
  </div>

  <button class="open-btn" onclick="openDashboard()">Open mission planner</button>

  <div class="info">
    <div class="info-item">
      <svg viewBox="0 0 24 24"><circle cx="6" cy="17" r="3"/><circle cx="16" cy="17" r="3"/><polyline points="9 17 9 4 19 4 19 17"/><line x1="9" y1="8" x2="19" y2="8"/></svg>
      Worship songs & lyrics
    </div>
    <div class="info-item">
      <svg viewBox="0 0 24 24"><path d="M4 5h7"/><path d="M9 3v2c0 4.418-2.239 8-5 8"/><path d="M5 9c0 2.144 2.952 3.908 6.7 4"/><path d="M12 20l4-9 4 9"/><path d="M19.1 18h-6.2"/></svg>
      Common & evangelism phrases
    </div>
    <div class="info-item">
      <svg viewBox="0 0 24 24"><path d="M19.5 13.572l-7.5 7.428l-7.5-7.428a5 5 0 1 1 7.5-6.566a5 5 0 1 1 7.5 6.572"/></svg>
      Evangelism toolkit
    </div>
    <div class="info-item">
      <svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="4" y1="11" x2="20" y2="11"/></svg>
      Daily schedule & itinerary
    </div>
    <div class="info-item">
      <svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
      Budget tracking
    </div>
  </div>

<script>
  const vscode = acquireVsCodeApi();
  function openDashboard() { vscode.postMessage({ command: 'openDashboard' }); }
</script>
</body>
</html>`;
  }
}
