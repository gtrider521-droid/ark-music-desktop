# 🚀 Quick Setup Guide for gtrider521-droid

## Step 1: Create GitHub Repository

1. Go to: https://github.com/new
2. Fill in:
   - **Repository name:** `ark-music-desktop`
   - **Description:** Ark AI Music Platform - Desktop Application
   - **Visibility:** Public (required for free auto-updates)
3. Click **Create repository**
4. **DON'T** initialize with README (we already have code)

## Step 2: Create Personal Access Token

1. Go to: https://github.com/settings/tokens
2. Click **"Generate new token (classic)"**
3. Settings:
   - **Note:** Ark Desktop Releases
   - **Expiration:** 90 days (or No expiration)
   - **Scopes:** ✅ Check `repo` (Full control)
4. Click **Generate token**
5. **COPY THE TOKEN NOW** (you won't see it again!)

## Step 3: Push Code to GitHub

Run these commands in your terminal:

```bash
cd /app/desktop

# Add your GitHub repo as remote
git remote add origin https://github.com/gtrider521-droid/ark-music-desktop.git

# Push to GitHub (will prompt for username/password)
# Username: gtrider521-droid
# Password: YOUR_PERSONAL_ACCESS_TOKEN (not your GitHub password!)
git push -u origin main
```

## Step 4: Build First Release

```bash
# Set your token as environment variable
export GH_TOKEN="ghp_your_token_here"

# Build and publish to GitHub Releases
npm run publish
```

This will:
- Build Windows installer (.exe)
- Build Linux AppImage
- Create GitHub Release v1.0.0
- Upload installers to the release

## Step 5: Verify Release

1. Go to: https://github.com/gtrider521-droid/ark-music-desktop/releases
2. You should see **v1.0.0** with:
   - `Ark Music Setup 1.0.0.exe` (Windows)
   - `Ark Music-1.0.0.AppImage` (Linux)

---

## Alternative: Use Emergent's "Save to GitHub"

Instead of command line, you can use the **"Save to GitHub"** button in the Emergent chat to push the code.

---

## Troubleshooting

**"Authentication failed"**
- Make sure you're using the Personal Access Token, not your GitHub password
- Token must have `repo` scope

**"Repository not found"**
- Create the repo on GitHub first (Step 1)
- Check the repo name matches: `ark-music-desktop`

**"Permission denied"**
- Token might have expired
- Generate a new token with `repo` scope
