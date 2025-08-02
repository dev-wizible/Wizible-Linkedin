LinkedIn Profile Sidebar Extension

A Chrome extension that extracts LinkedIn profile data and displays it in a resizable sidebar. Built with TypeScript, Vite, and Web Components.

## Features

- **Profile Data Extraction**: Extracts name, headline, location, about, experience, education, skills, and contact information
- **Resizable Sidebar**: 360px default width, resizable from 280px to 600px
- **Floating Action Button**: Easy access with keyboard shortcut (Alt+Shift+L)
- **Data Caching**: Chrome storage with 1-hour TTL for performance
- **Copy Functionality**: Export as JSON or formatted summary
- **Responsive Design**: Works on different screen sizes
- **Privacy Focused**: No external requests, all processing is client-side

## Installation

### Development Setup

1. Clone the repository
2. Install dependencies:

   ```bash
   npm install
   ```

3. Build the extension:

   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Usage

1. Navigate to any LinkedIn profile page (`https://www.linkedin.com/in/*`)
2. Click the floating blue button on the right side of the page
3. Or use the keyboard shortcut: `Alt+Shift+L`
4. View extracted profile information in the sidebar
5. Use the action buttons to copy data or refresh

## Project Structure

```
linkedin-sidebar-ext/
├─ src/
│  ├─ content/
│  │  ├─ content.ts       // Main entry, bootstraps sidebar, observers, messaging
│  │  ├─ scraper.ts       // DOM extraction utilities for LinkedIn
│  │  ├─ ui/
│  │  │  ├─ sidebar.ts    // Web Component <ls-sidebar>
│  │  │  ├─ sidebar.css   // Scoped styles with CSS variables
│  │  │  └─ templates.ts  // HTML template strings & skeletons
│  │  └─ utils/
│  │     ├─ dom.ts        // DOM utilities, waitForElement, selectors
│  │     ├─ scroll.ts     // Auto-scroll for lazy loading
│  │     ├─ clipboard.ts  // Copy to clipboard functionality
│  │     └─ storage.ts    // Chrome storage API wrapper
│  ├─ background/
│  │  └─ worker.ts        // Service worker for commands/future features
│  └─ types/profile.ts    // TypeScript interfaces
├─ public/
│  ├─ icons/icon.svg
│  └─ _locales/en/messages.json
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ .eslintrc.cjs
├─ .prettierrc
├─ manifest.json
└─ README.md
```

## Development

### Available Scripts

- `npm run build` - Build the extension for production
- `npm run dev` - Build in watch mode for development
- `npm run typecheck` - Run TypeScript type checking
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run clean` - Clean dist directory

### Tech Stack

- **Chrome Extension Manifest V3**
- **TypeScript** (strict mode)
- **Vite** (build & bundling)
- **Vanilla Web Components + Shadow DOM**
- **CSS** (scoped inside Shadow DOM)
- **ESLint + Prettier**

## Data Extraction

The extension extracts the following profile information:

- **Basic Info**: Name, headline, location, about
- **Experience**: Job titles, companies, dates, descriptions
- **Education**: Schools, degrees, fields of study, dates
- **Skills**: Top visible skills (up to 10)
- **Contact**: Email and websites (if publicly available)

## Privacy & Security

- **No external requests**: All processing is done client-side
- **Minimal permissions**: Only `activeTab` and `storage`
- **No data transmission**: Profile data stays on your device
- **Chrome Web Store ready**: Proper manifest and security practices

## Browser Support

- Chrome 88+
- Edge 88+ (Chromium-based)
- Other Chromium-based browsers

## Troubleshooting

### Extension not working on LinkedIn?

1. Make sure you're on a LinkedIn profile page (`linkedin.com/in/*`)
2. Check the browser console for any errors
3. Try refreshing the page
4. Ensure the extension is enabled in Chrome

### Sidebar not appearing?

1. Look for the blue floating button on the right side
2. Try the keyboard shortcut: `Alt+Shift+L`
3. Check if the page is fully loaded

### Data extraction issues?

1. Some profiles may be private or have limited information
2. LinkedIn's layout changes may require updates
3. Check the warnings section in the sidebar for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint` and `npm run typecheck`
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Notes

- **Icons**: The extension currently uses a placeholder SVG icon. For production, replace with proper PNG icons (16x16, 48x48, 128x128)
- **Testing**: This extension is designed for manual testing on real LinkedIn profiles
- **Performance**: Optimized for fast loading and smooth user experience
