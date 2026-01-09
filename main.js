/**
 * Ark Music Desktop - Main Process
 * Electron app wrapping the Ark Music web application
 */

const { app, BrowserWindow, Menu, shell, ipcMain, dialog, nativeTheme } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');
const Store = require('electron-store');

// Initialize store for user preferences
const store = new Store({
  defaults: {
    windowBounds: { width: 1400, height: 900 },
    startMinimized: false,
    minimizeToTray: true,
    autoLaunch: false,
    theme: 'dark'
  }
});

// Keep reference to window
let mainWindow = null;
let tray = null;

// App URL - production or development
const APP_URL = process.env.NODE_ENV === 'development' 
  ? 'http://localhost:3000' 
  : 'https://ark-app.preview.emergentagent.com';

// Create the main application window
function createWindow() {
  const { width, height } = store.get('windowBounds');
  
  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 1024,
    minHeight: 700,
    title: 'Ark Music',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    backgroundColor: '#000000',
    titleBarStyle: 'hiddenInset', // macOS style
    frame: process.platform === 'darwin' ? true : true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: true,
      allowRunningInsecureContent: false
    },
    show: false // Don't show until ready
  });

  // Load the app
  mainWindow.loadURL(APP_URL);

  // Show when ready
  mainWindow.once('ready-to-show', () => {
    if (!store.get('startMinimized')) {
      mainWindow.show();
    }
  });

  // Save window size on resize
  mainWindow.on('resize', () => {
    const { width, height } = mainWindow.getBounds();
    store.set('windowBounds', { width, height });
  });

  // Handle close button
  mainWindow.on('close', (event) => {
    if (store.get('minimizeToTray') && !app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
      return false;
    }
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  // Create application menu
  createMenu();
  
  // Create system tray
  createTray();

  return mainWindow;
}

// Create application menu
function createMenu() {
  const template = [
    {
      label: 'Ark Music',
      submenu: [
        { label: 'About Ark Music', click: showAbout },
        { type: 'separator' },
        { label: 'Check for Updates...', click: checkForUpdates },
        { type: 'separator' },
        {
          label: 'Preferences',
          accelerator: 'CmdOrCtrl+,',
          click: showPreferences
        },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
        { type: 'separator' },
        { role: 'toggleDevTools' }
      ]
    },
    {
      label: 'Navigate',
      submenu: [
        { label: 'Home', accelerator: 'CmdOrCtrl+H', click: () => navigateTo('/') },
        { label: 'Studio', accelerator: 'CmdOrCtrl+S', click: () => navigateTo('/studio') },
        { label: 'Voice Trainer', accelerator: 'CmdOrCtrl+V', click: () => navigateTo('/voice-trainer') },
        { label: 'Tools', accelerator: 'CmdOrCtrl+T', click: () => navigateTo('/tools') },
        { type: 'separator' },
        { label: 'My Library', accelerator: 'CmdOrCtrl+L', click: () => navigateTo('/songs') },
        { label: 'Profile', accelerator: 'CmdOrCtrl+P', click: () => navigateTo('/profile') }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'zoom' },
        { type: 'separator' },
        { role: 'front' },
        { type: 'separator' },
        { role: 'close' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Documentation', click: () => shell.openExternal('https://ark-app.preview.emergentagent.com/resources') },
        { label: 'Report Bug', click: () => navigateTo('/profile') },
        { type: 'separator' },
        { label: 'Visit Website', click: () => shell.openExternal('https://ark-app.preview.emergentagent.com') }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// Create system tray
function createTray() {
  const { Tray, nativeImage } = require('electron');
  
  // Create tray icon
  const iconPath = path.join(__dirname, 'assets', 'tray-icon.png');
  let trayIcon;
  
  try {
    trayIcon = nativeImage.createFromPath(iconPath);
    if (trayIcon.isEmpty()) {
      // Fallback: create a simple icon
      trayIcon = nativeImage.createEmpty();
    }
  } catch (e) {
    trayIcon = nativeImage.createEmpty();
  }
  
  tray = new Tray(trayIcon.resize({ width: 16, height: 16 }));
  tray.setToolTip('Ark Music');
  
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Open Ark Music', click: () => mainWindow.show() },
    { type: 'separator' },
    { label: 'Studio', click: () => { mainWindow.show(); navigateTo('/studio'); } },
    { label: 'My Library', click: () => { mainWindow.show(); navigateTo('/songs'); } },
    { type: 'separator' },
    { label: 'Quit', click: () => { app.isQuitting = true; app.quit(); } }
  ]);
  
  tray.setContextMenu(contextMenu);
  
  tray.on('click', () => {
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
    }
  });
}

// Navigate to a route
function navigateTo(route) {
  if (mainWindow) {
    mainWindow.loadURL(`${APP_URL}${route}`);
  }
}

// Show about dialog
function showAbout() {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'About Ark Music',
    message: 'Ark Music Desktop',
    detail: `Version: ${app.getVersion()}\n\nThe Ultimate AI Music Platform\n\n© 2024 Ark Music. All rights reserved.`
  });
}

// Show preferences (navigate to profile/settings)
function showPreferences() {
  navigateTo('/profile');
}

// Check for updates
function checkForUpdates() {
  autoUpdater.checkForUpdatesAndNotify();
}

// Auto-updater events
autoUpdater.on('update-available', () => {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'Update Available',
    message: 'A new version of Ark Music is available. It will be downloaded in the background.'
  });
});

autoUpdater.on('update-downloaded', () => {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: 'Update Ready',
    message: 'A new version has been downloaded. Restart the app to apply the update.',
    buttons: ['Restart Now', 'Later']
  }).then((result) => {
    if (result.response === 0) {
      autoUpdater.quitAndInstall();
    }
  });
});

// IPC handlers for renderer communication
ipcMain.handle('get-version', () => app.getVersion());
ipcMain.handle('get-platform', () => process.platform);
ipcMain.handle('get-store', (event, key) => store.get(key));
ipcMain.handle('set-store', (event, key, value) => store.set(key, value));

ipcMain.handle('show-save-dialog', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, options);
  return result;
});

ipcMain.handle('show-open-dialog', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, options);
  return result;
});

// Handle file drops
ipcMain.on('file-drop', (event, filePaths) => {
  // Handle dropped audio files
  console.log('Files dropped:', filePaths);
});

// App lifecycle events
app.whenReady().then(() => {
  createWindow();
  
  // Check for updates on startup (production only)
  if (process.env.NODE_ENV !== 'development') {
    autoUpdater.checkForUpdatesAndNotify();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  } else {
    mainWindow.show();
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
});

// Handle certificate errors (for development)
app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
  if (process.env.NODE_ENV === 'development') {
    event.preventDefault();
    callback(true);
  } else {
    callback(false);
  }
});

// Security: Prevent new window creation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, url) => {
    event.preventDefault();
    shell.openExternal(url);
  });
});
