# Ark Music Desktop Application

Cross-platform desktop application for Ark AI Music Platform built with Electron.

## Features

- **Native Desktop Experience**: Full desktop app with system tray, menu bar, and keyboard shortcuts
- **Cross-Platform**: Works on Windows, macOS, and Linux
- **Auto-Updates**: Automatic updates when new versions are released
- **File Drag & Drop**: Drag audio files directly into the app
- **Native File Dialogs**: Save and open files using native system dialogs
- **System Tray**: Minimize to tray, quick access menu
- **Offline Support**: Works with cached content when offline

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + H` | Go to Home |
| `Cmd/Ctrl + S` | Go to Studio |
| `Cmd/Ctrl + V` | Go to Voice Trainer |
| `Cmd/Ctrl + T` | Go to Tools |
| `Cmd/Ctrl + L` | Go to Library |
| `Cmd/Ctrl + P` | Go to Profile |
| `Cmd/Ctrl + ,` | Preferences |
| `Cmd/Ctrl + Q` | Quit |

## Development

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
cd desktop
npm install
```

### Run in Development

```bash
npm run dev
```

### Build for Production

```bash
# Build for current platform
npm run build

# Build for specific platform
npm run build:win    # Windows
npm run build:mac    # macOS  
npm run build:linux  # Linux
```

## Project Structure

```
desktop/
├── main.js          # Main Electron process
├── preload.js       # Preload script for secure IPC
├── package.json     # Dependencies and build config
├── assets/          # App icons
│   ├── icon.ico     # Windows icon
│   ├── icon.icns    # macOS icon
│   └── icon.png     # Linux/tray icon
└── dist/            # Build output
```

## Build Outputs

| Platform | Format | Location |
|----------|--------|----------|
| Windows | NSIS Installer | `dist/Ark Music Setup.exe` |
| Windows | Portable | `dist/Ark Music.exe` |
| macOS | DMG | `dist/Ark Music.dmg` |
| macOS | ZIP | `dist/Ark Music.zip` |
| Linux | AppImage | `dist/Ark Music.AppImage` |
| Linux | DEB | `dist/ark-music.deb` |

## Desktop-Specific APIs

The desktop app exposes additional APIs via `window.arkDesktop`:

```javascript
// Check if running in desktop app
if (window.arkDesktop?.isDesktop) {
  // Get app version
  const version = await window.arkDesktop.getVersion();
  
  // Open native file dialog
  const result = await window.arkDesktop.openFile([
    { name: 'Audio Files', extensions: ['mp3', 'wav'] }
  ]);
  
  // Save file with native dialog
  await window.arkDesktop.saveFile(data, 'output.mp3');
  
  // Show native notification
  window.arkDesktop.showNotification('Job Complete', 'Your stems are ready!');
  
  // Listen for file drops
  window.arkDesktop.onFileDrop((files) => {
    console.log('Dropped files:', files);
  });
}
```

## Auto-Updates

The app checks for updates on startup and notifies users when a new version is available. Updates are downloaded in the background and applied on restart.

To enable auto-updates, configure your update server in `electron-builder.yml` or use GitHub Releases.

## Icons

Replace the placeholder icons in `assets/` with your app icons:

- `icon.ico` - Windows (256x256, ICO format)
- `icon.icns` - macOS (512x512, ICNS format)
- `icon.png` - Linux/Tray (512x512, PNG format)
- `tray-icon.png` - System tray (16x16 or 32x32, PNG format)

## License

MIT © Ark Music
