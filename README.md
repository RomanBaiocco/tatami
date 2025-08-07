# Tatami

A Chrome browser extension that allows you to select and capture elements on any webpage, just like the browser developer tools element picker. Get both visual screenshots and HTML code with simple clicks.

## Features

- 🎯 **Element Selection**: Click to select any element on a webpage with visual highlighting
- 📸 **Screenshot Capture**: Automatically crops and copies element screenshots to clipboard
- 📝 **HTML Extraction**: Get formatted HTML code of selected elements
- ⌥ **Smart Selection**: Option+click for HTML, normal click for screenshots
- ⌨️ **Keyboard Shortcut**: `Cmd + Shift + E` (Mac) / `Ctrl + Shift + C` (Windows/Linux)
- 🎨 **Visual Feedback**: Blue border highlighting while selecting
- 🔍 **CSS Selector**: Generates precise CSS selectors for elements

## Installation

### From Source
1. Clone or download this repository
2. Install dependencies:
   ```bash
   bun install
   ```
3. Build the extension:
   ```bash
   bun run build
   ```
4. Open Chrome and navigate to `chrome://extensions/`
5. Enable "Developer mode" (toggle in top right)
6. Click "Load unpacked" and select the project directory

## Usage

### Starting Selection
- **Keyboard shortcut**: Press `Cmd + Shift + E` (Mac) or `Ctrl + Shift + C` (Windows/Linux)
- **Extension popup**: Click the extension icon and press "Start Selecting"

### Selecting Elements
- **Normal click**: Captures and copies element screenshot to clipboard
- **Option+click**: Copies formatted HTML code to clipboard
- **Hover**: See live preview with blue border highlighting
- **Cancel**: Press `Escape` key to stop selection

### What Gets Copied
- **Screenshot mode**: PNG image of the exact element bounds
- **HTML mode**: Formatted HTML code (both rich text and plain text formats)

## Development

### Prerequisites
- [Bun](https://bun.sh/) runtime
- Chrome browser

### Building
```bash
# Install dependencies
bun install

# Build for development
bun run build

# Watch mode for development
bun run dev
```

### Project Structure
```
├── src/
│   ├── content.ts      # Element selection logic
│   ├── background.ts   # Screenshot capture & processing
│   └── popup.ts        # Extension popup interface
├── dist/               # Compiled JavaScript (generated)
├── manifest.json       # Extension configuration
├── popup.html          # Extension popup UI
├── content.css         # Element highlighting styles
└── package.json        # Build configuration
```

### Technologies
- **TypeScript** for type safety
- **Chrome Extensions Manifest V3**
- **Canvas API** for image processing
- **Clipboard API** for copying content

## Permissions

The extension requires these permissions:
- `activeTab`: Access current webpage for element selection
- `scripting`: Inject content scripts for selection functionality
- `clipboardWrite`: Copy screenshots and HTML to clipboard

## Browser Compatibility

- ✅ Chrome (Manifest V3)
- ✅ Edge (Chromium-based)
- ❌ Firefox (uses different extension format)
- ❌ Safari (uses different extension format)

## Troubleshooting

### Extension not working
1. Reload the extension at `chrome://extensions/`
2. Check console for errors (F12 → Console)
3. Ensure you're on a regular webpage (not chrome:// pages)

### Keyboard shortcut conflicts
- Check `chrome://extensions/shortcuts` for conflicts
- Customize the shortcut if needed

### Clipboard not working
- Ensure clipboard permissions are granted
- Try refreshing the webpage
- Check browser console for permission errors

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test thoroughly
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Changelog

### v1.0.0
- Initial release
- Element selection with visual highlighting
- Screenshot capture and clipboard copy
- HTML extraction and formatting
- Option+click for HTML mode
- Keyboard shortcut support
- TypeScript implementation