#!/bin/bash
# Icon Generation Script for Ark Music Desktop
# Requires: ImageMagick (convert command)

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    echo "ImageMagick is required. Install it with:"
    echo "  macOS: brew install imagemagick"
    echo "  Ubuntu: sudo apt install imagemagick"
    echo "  Windows: choco install imagemagick"
    exit 1
fi

# Source SVG
SVG_FILE="assets/icon.svg"
ICONS_DIR="assets/icons"

# Create icons directory
mkdir -p "$ICONS_DIR"

echo "Generating icons from $SVG_FILE..."

# Generate PNG icons at various sizes (for Linux)
for size in 16 24 32 48 64 128 256 512 1024; do
    echo "  Creating ${size}x${size} PNG..."
    convert -background none -resize ${size}x${size} "$SVG_FILE" "$ICONS_DIR/${size}x${size}.png"
done

# Copy main sizes to assets root
cp "$ICONS_DIR/512x512.png" "assets/icon.png"
cp "$ICONS_DIR/32x32.png" "assets/tray-icon.png"

echo "PNG icons generated!"

# Generate Windows ICO (multi-resolution)
echo "Generating Windows ICO..."
convert "$ICONS_DIR/16x16.png" "$ICONS_DIR/24x24.png" "$ICONS_DIR/32x32.png" \
        "$ICONS_DIR/48x48.png" "$ICONS_DIR/64x64.png" "$ICONS_DIR/128x128.png" \
        "$ICONS_DIR/256x256.png" "assets/icon.ico"
echo "Windows ICO generated!"

# Generate macOS ICNS
echo "Generating macOS ICNS..."
if command -v iconutil &> /dev/null; then
    # macOS native method
    ICONSET_DIR="assets/icon.iconset"
    mkdir -p "$ICONSET_DIR"
    
    cp "$ICONS_DIR/16x16.png" "$ICONSET_DIR/icon_16x16.png"
    cp "$ICONS_DIR/32x32.png" "$ICONSET_DIR/icon_16x16@2x.png"
    cp "$ICONS_DIR/32x32.png" "$ICONSET_DIR/icon_32x32.png"
    cp "$ICONS_DIR/64x64.png" "$ICONSET_DIR/icon_32x32@2x.png"
    cp "$ICONS_DIR/128x128.png" "$ICONSET_DIR/icon_128x128.png"
    cp "$ICONS_DIR/256x256.png" "$ICONSET_DIR/icon_128x128@2x.png"
    cp "$ICONS_DIR/256x256.png" "$ICONSET_DIR/icon_256x256.png"
    cp "$ICONS_DIR/512x512.png" "$ICONSET_DIR/icon_256x256@2x.png"
    cp "$ICONS_DIR/512x512.png" "$ICONSET_DIR/icon_512x512.png"
    cp "$ICONS_DIR/1024x1024.png" "$ICONSET_DIR/icon_512x512@2x.png"
    
    iconutil -c icns "$ICONSET_DIR" -o "assets/icon.icns"
    rm -rf "$ICONSET_DIR"
    echo "macOS ICNS generated!"
else
    # Alternative using png2icns or ImageMagick
    if command -v png2icns &> /dev/null; then
        png2icns "assets/icon.icns" "$ICONS_DIR/16x16.png" "$ICONS_DIR/32x32.png" \
                 "$ICONS_DIR/128x128.png" "$ICONS_DIR/256x256.png" "$ICONS_DIR/512x512.png"
        echo "macOS ICNS generated!"
    else
        echo "Note: iconutil or png2icns not found. ICNS generation skipped."
        echo "On macOS, run: iconutil -c icns assets/icon.iconset"
        echo "Or install png2icns: brew install libicns"
    fi
fi

echo ""
echo "✅ Icon generation complete!"
echo ""
echo "Generated files:"
echo "  - assets/icon.png (512x512 for Linux)"
echo "  - assets/icon.ico (Windows)"
echo "  - assets/icon.icns (macOS)"
echo "  - assets/tray-icon.png (System tray)"
echo "  - assets/icons/*.png (All sizes)"
