# GitHub Repository Setup for Ark Music Desktop

Follow these steps to set up your GitHub repository for desktop app releases with auto-updates.

## Step 1: Create GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Repository name: `ark-music-desktop`
3. Description: "Ark AI Music Platform - Desktop Application"
4. Set to **Public** (required for free auto-updates) or **Private** (requires GitHub Pro)
5. Click **Create repository**

## Step 2: Create Personal Access Token

1. Go to [GitHub Settings → Developer settings → Personal access tokens → Tokens (classic)](https://github.com/settings/tokens)
2. Click **Generate new token (classic)**
3. Note: "Ark Desktop Releases"
4. Expiration: 90 days or "No expiration"
5. Select scopes:
   - ✅ `repo` (Full control of private repositories)
6. Click **Generate token**
7. **Copy the token** (you won't see it again!)

## Step 3: Push Desktop App to Repository

```bash
# Navigate to desktop folder
cd /app/desktop

# Initialize git repository
git init

# Add all files
git add .

# Commit
git commit -m "Initial desktop app release"

# Add remote origin (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/ark-music-desktop.git

# Push to main branch
git branch -M main
git push -u origin main
```

## Step 4: Update Configuration

Edit `electron-builder.yml` and replace `YOUR_GITHUB_USERNAME`:

```yaml
publish:
  provider: github
  owner: YOUR_ACTUAL_USERNAME  # ← Change this
  repo: ark-music-desktop
  releaseType: release
```

Also update `package.json`:

```json
"repository": {
  "type": "git",
  "url": "https://github.com/YOUR_ACTUAL_USERNAME/ark-music-desktop.git"
}
```

## Step 5: Build and Publish First Release

```bash
# Set GitHub token
export GH_TOKEN="ghp_your_token_here"

# Build and publish (creates GitHub Release automatically)
npm run publish
```

## Step 6: Set Up GitHub Actions (Optional)

For automatic builds on every release:

1. Go to your repo → Settings → Secrets and variables → Actions
2. Add these secrets:
   - `GH_TOKEN`: Your Personal Access Token

For signed builds, also add:
   - `WIN_CSC_LINK`: Base64-encoded Windows certificate
   - `WIN_CSC_KEY_PASSWORD`: Windows certificate password
   - `MAC_CSC_LINK`: Base64-encoded macOS certificate
   - `MAC_CSC_KEY_PASSWORD`: macOS certificate password
   - `APPLE_ID`: Apple Developer email
   - `APPLE_APP_SPECIFIC_PASSWORD`: App-specific password
   - `APPLE_TEAM_ID`: Apple Team ID

## Step 7: Create a Release

### Option A: Manual Release
```bash
# Update version in package.json
npm version patch  # or minor/major

# Build and publish
npm run publish
```

### Option B: Git Tag (triggers GitHub Actions)
```bash
# Create version tag
git tag v1.0.0
git push origin v1.0.0

# GitHub Actions will build and release automatically
```

## Verification

1. Go to your repo → Releases
2. You should see "v1.0.0" with attached installers:
   - `Ark Music Setup 1.0.0.exe` (Windows)
   - `Ark Music-1.0.0.dmg` (macOS)
   - `Ark Music-1.0.0.AppImage` (Linux)

## Testing Auto-Updates

1. Install version 1.0.0
2. Publish version 1.0.1
3. Open the installed app
4. App should detect and offer to download the update

---

## Quick Reference

| Command | Description |
|---------|-------------|
| `npm run dev` | Run in development mode |
| `npm run build` | Build for current platform |
| `npm run build:win` | Build Windows installer |
| `npm run build:mac` | Build macOS DMG |
| `npm run build:linux` | Build Linux AppImage |
| `npm run publish` | Build and publish to GitHub |

## Troubleshooting

### "Cannot find release"
- Ensure `GH_TOKEN` is set correctly
- Check repository owner/name in `electron-builder.yml`

### "Code signing failed"
- Skip signing for initial testing by removing certificate config
- Add `"forceCodeSigning": false` to win/mac config

### "Asset already exists"
- Delete the existing release on GitHub
- Or increment version number
