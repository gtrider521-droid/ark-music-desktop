# Ark Music Desktop - Build & Release Guide

## 📋 Prerequisites

1. **Node.js 18+** installed
2. **Git** installed
3. **GitHub account** with a repository for releases

## 🚀 Quick Start

```bash
cd desktop
npm install
npm run build  # Build for current platform
```

---

## 🔐 Code Signing Setup

Code signing eliminates security warnings and builds user trust.

### Windows Code Signing

#### Option 1: Purchase a Code Signing Certificate (~$100-400/year)

**Recommended providers:**
- [Sectigo](https://sectigo.com/ssl-certificates-tls/code-signing) (~$100/year)
- [DigiCert](https://www.digicert.com/signing/code-signing-certificates) (~$400/year)
- [Comodo](https://comodosslstore.com/code-signing) (~$80/year)

**Steps:**
1. Purchase certificate from provider
2. Complete identity verification (usually 1-3 days)
3. Download `.pfx` certificate file
4. Add to `electron-builder.yml`:

```yaml
win:
  certificateFile: path/to/certificate.pfx
  certificatePassword: ${WIN_CSC_KEY_PASSWORD}
```

5. Set environment variable:
```bash
export WIN_CSC_KEY_PASSWORD="your_password"
```

#### Option 2: Self-Signed Certificate (Development Only)

```powershell
# PowerShell (Windows)
$cert = New-SelfSignedCertificate -Type CodeSigningCert -Subject "CN=Ark Music" -KeyUsage DigitalSignature -FriendlyName "Ark Music Dev" -CertStoreLocation "Cert:\CurrentUser\My" -TextExtension @("2.5.29.37={text}1.3.6.1.5.5.7.3.3", "2.5.29.19={text}")

Export-PfxCertificate -Cert $cert -FilePath "ark-dev.pfx" -Password (ConvertTo-SecureString -String "password" -Force -AsPlainText)
```

⚠️ **Note:** Self-signed certs still show Windows SmartScreen warnings to users.

---

### macOS Code Signing & Notarization

#### Requirements:
- Apple Developer Account ($99/year): https://developer.apple.com
- Xcode Command Line Tools

#### Steps:

1. **Create Developer ID Certificate:**
   - Login to [Apple Developer Portal](https://developer.apple.com/account)
   - Go to Certificates, Identifiers & Profiles
   - Create "Developer ID Application" certificate
   - Download and install in Keychain

2. **Get Team ID:**
   - Find in Apple Developer Portal → Membership → Team ID

3. **Create App-Specific Password** (for notarization):
   - Go to [appleid.apple.com](https://appleid.apple.com)
   - Security → App-Specific Passwords → Generate

4. **Configure electron-builder.yml:**

```yaml
mac:
  identity: "Developer ID Application: Your Name (TEAM_ID)"
  hardenedRuntime: true
  gatekeeperAssess: false
  entitlements: entitlements.mac.plist
  entitlementsInherit: entitlements.mac.plist
  notarize:
    teamId: YOUR_TEAM_ID
```

5. **Set Environment Variables:**

```bash
export APPLE_ID="your@email.com"
export APPLE_APP_SPECIFIC_PASSWORD="xxxx-xxxx-xxxx-xxxx"
export APPLE_TEAM_ID="XXXXXXXXXX"
```

---

## 📦 Building Releases

### Build for All Platforms

```bash
# Install dependencies
npm install

# Build for current platform
npm run build

# Build for specific platforms
npm run build:win    # Windows (NSIS + Portable)
npm run build:mac    # macOS (DMG + ZIP)
npm run build:linux  # Linux (AppImage + DEB + RPM)
```

### Build Output

| Platform | Files | Location |
|----------|-------|----------|
| Windows | `Ark Music Setup 1.0.0.exe`, `Ark Music 1.0.0.exe` | `dist/` |
| macOS | `Ark Music-1.0.0.dmg`, `Ark Music-1.0.0-mac.zip` | `dist/` |
| Linux | `Ark Music-1.0.0.AppImage`, `ark-music_1.0.0_amd64.deb` | `dist/` |

---

## 🔄 Auto-Updates with GitHub Releases

### 1. Create GitHub Repository

```bash
# Initialize git (if not already)
git init
git remote add origin https://github.com/YOUR_USERNAME/ark-music-desktop.git
```

### 2. Configure electron-builder.yml

```yaml
publish:
  provider: github
  owner: YOUR_GITHUB_USERNAME
  repo: ark-music-desktop
  releaseType: release
```

### 3. Set GitHub Token

Create a Personal Access Token:
1. Go to GitHub → Settings → Developer settings → Personal access tokens
2. Generate new token with `repo` scope
3. Set environment variable:

```bash
export GH_TOKEN="ghp_xxxxxxxxxxxxxxxxxxxx"
```

### 4. Publish Release

```bash
# Build and publish to GitHub Releases
npm run publish

# Or manually:
npx electron-builder --publish always
```

### 5. Release Workflow

1. Update version in `package.json`
2. Commit changes
3. Run `npm run publish`
4. GitHub Release is created automatically
5. Users receive update notification in app

---

## 🏗️ CI/CD Setup (GitHub Actions)

Create `.github/workflows/build.yml`:

```yaml
name: Build and Release

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: ${{ matrix.os }}
    strategy:
      matrix:
        os: [ubuntu-latest, windows-latest, macos-latest]
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          
      - name: Install Dependencies
        run: npm ci
        working-directory: desktop
        
      - name: Build
        env:
          GH_TOKEN: ${{ secrets.GH_TOKEN }}
          # Windows signing
          WIN_CSC_LINK: ${{ secrets.WIN_CSC_LINK }}
          WIN_CSC_KEY_PASSWORD: ${{ secrets.WIN_CSC_KEY_PASSWORD }}
          # macOS signing
          APPLE_ID: ${{ secrets.APPLE_ID }}
          APPLE_APP_SPECIFIC_PASSWORD: ${{ secrets.APPLE_APP_SPECIFIC_PASSWORD }}
          APPLE_TEAM_ID: ${{ secrets.APPLE_TEAM_ID }}
          CSC_LINK: ${{ secrets.MAC_CSC_LINK }}
          CSC_KEY_PASSWORD: ${{ secrets.MAC_CSC_KEY_PASSWORD }}
        run: npm run publish
        working-directory: desktop
```

### Required GitHub Secrets:

| Secret | Description |
|--------|-------------|
| `GH_TOKEN` | GitHub Personal Access Token |
| `WIN_CSC_LINK` | Base64 encoded Windows certificate |
| `WIN_CSC_KEY_PASSWORD` | Windows certificate password |
| `MAC_CSC_LINK` | Base64 encoded macOS certificate |
| `MAC_CSC_KEY_PASSWORD` | macOS certificate password |
| `APPLE_ID` | Apple Developer email |
| `APPLE_APP_SPECIFIC_PASSWORD` | App-specific password |
| `APPLE_TEAM_ID` | Apple Team ID |

---

## 📝 Versioning

Update version in `package.json` before each release:

```json
{
  "version": "1.0.1"
}
```

Or use npm version:
```bash
npm version patch  # 1.0.0 → 1.0.1
npm version minor  # 1.0.0 → 1.1.0
npm version major  # 1.0.0 → 2.0.0
```

---

## 🧪 Testing Updates

1. Build version 1.0.0 and install
2. Increment to version 1.0.1
3. Build and publish 1.0.1
4. Open installed 1.0.0 app
5. App should detect and download update

---

## 📊 Summary Checklist

### Before First Release:
- [ ] Create GitHub repository
- [ ] Generate GitHub Personal Access Token
- [ ] Generate app icons (run `./scripts/generate-icons.sh`)
- [ ] Update `electron-builder.yml` with your GitHub username/repo

### For Signed Releases (Recommended):
- [ ] Purchase Windows code signing certificate
- [ ] Enroll in Apple Developer Program
- [ ] Configure signing in `electron-builder.yml`

### Each Release:
- [ ] Update version in `package.json`
- [ ] Test locally
- [ ] Run `npm run publish`
- [ ] Verify GitHub Release was created
- [ ] Test auto-update from previous version
