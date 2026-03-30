const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const { startServer } = require('./src/app');

// Keep global reference to window object
let mainWindow;

async function createWindow() {
  // Use a fixed port or env port
  const PORT = process.env.PORT || 5000;
  
  // Start our Node/Express backend before creating the window!
  await startServer(PORT);

  mainWindow = new BrowserWindow({
    width: 1060,
    height: 760,
    minWidth: 800,
    minHeight: 600,
    title: "VaultX Password Manager",
    backgroundColor: '#1a1a1e', // matches the new dark theme body color
    autoHideMenuBar: true,      // clean look
    show: false,                // Don't show until ready
    webPreferences: {
      nodeIntegration: false,   // secure
      contextIsolation: true
    }
  });

  // Load the running express app
  mainWindow.loadURL(`http://localhost:${PORT}`);

  // Show window smoothly when it's ready to prevent white flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Prevent external links from opening inside the app!
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  // On windows/linux, clicking X closes the app completely
  if (process.platform !== 'darwin') {
    app.quit();
    process.exit(0); // Ensure backend shuts down properly
  }
});
