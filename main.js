const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
require('./server');

let mainWindow;

app.whenReady().then(() => {
  mainWindow = new BrowserWindow({
    width: 1200, height: 800, minWidth: 900, minHeight: 600,
    title: 'Markdown 写作台',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });
  mainWindow.loadURL('http://localhost:3459');
  mainWindow.setMenuBarVisibility(false);
});

// PDF 导出（Electron 内置，不需要 Puppeteer）
ipcMain.handle('export-pdf', async (event, html) => {
  const win = new BrowserWindow({ show: false, webPreferences: { nodeIntegration: false } });
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  const pdf = await win.webContents.printToPDF({
    pageSize: 'A4',
    margins: { top: 20, bottom: 20, left: 20, right: 20 },
    printBackground: true,
  });
  win.destroy();

  const { filePath } = await dialog.showSaveDialog(mainWindow, {
    title: '保存 PDF',
    defaultPath: 'document.pdf',
    filters: [{ name: 'PDF', extensions: ['pdf'] }],
  });
  if (filePath) {
    fs.writeFileSync(filePath, pdf);
    return { ok: true, path: filePath };
  }
  return { ok: false };
});

app.on('window-all-closed', () => app.quit());
