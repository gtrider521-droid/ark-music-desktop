/**
 * Ark Music Desktop - Preload Script
 * Exposes safe APIs to the renderer process
 */

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods to the renderer
contextBridge.exposeInMainWorld('arkDesktop', {
  // App info
  getVersion: () => ipcRenderer.invoke('get-version'),
  getPlatform: () => ipcRenderer.invoke('get-platform'),
  isDesktop: true,
  
  // Settings/preferences
  getPreference: (key) => ipcRenderer.invoke('get-store', key),
  setPreference: (key, value) => ipcRenderer.invoke('set-store', key, value),
  
  // File dialogs
  showSaveDialog: (options) => ipcRenderer.invoke('show-save-dialog', options),
  showOpenDialog: (options) => ipcRenderer.invoke('show-open-dialog', options),
  
  // File operations
  saveFile: async (data, defaultName, filters) => {
    const result = await ipcRenderer.invoke('show-save-dialog', {
      defaultPath: defaultName,
      filters: filters || [
        { name: 'Audio Files', extensions: ['mp3', 'wav', 'flac'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    return result;
  },
  
  openFile: async (filters) => {
    const result = await ipcRenderer.invoke('show-open-dialog', {
      properties: ['openFile'],
      filters: filters || [
        { name: 'Audio Files', extensions: ['mp3', 'wav', 'flac', 'm4a', 'ogg'] },
        { name: 'All Files', extensions: ['*'] }
      ]
    });
    return result;
  },
  
  // Notifications
  showNotification: (title, body) => {
    new Notification(title, { body });
  },
  
  // Events from main process
  onUpdateAvailable: (callback) => {
    ipcRenderer.on('update-available', callback);
  },
  
  onUpdateDownloaded: (callback) => {
    ipcRenderer.on('update-downloaded', callback);
  },
  
  // Drag and drop support
  onFileDrop: (callback) => {
    document.addEventListener('drop', (e) => {
      e.preventDefault();
      const files = Array.from(e.dataTransfer.files).map(f => f.path);
      if (files.length > 0) {
        callback(files);
      }
    });
    
    document.addEventListener('dragover', (e) => {
      e.preventDefault();
    });
  }
});

// Log that preload is ready
console.log('Ark Desktop preload script loaded');
