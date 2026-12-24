# ChromaCrate

A private, browser-based color workbench. Extract a palette from an image, edit individual colors, check WCAG text contrast and export CSS, JSON or SVG.

## Run locally

Serve the folder with any static web server. For example, from this directory:

```powershell
python -m http.server 8000
```

Open http://localhost:8000. No build step or dependencies are required.

## Features

- Three original sample illustrations and local image upload or drag-and-drop
- Weighted color clustering with 3–8 colors and individual color editing
- Hex copying, WCAG contrast ratios and text ratings
- CSS variables, JSON and SVG exports
- Named palettes saved in browser localStorage
- Responsive layout and keyboard-accessible controls

## Privacy

Images are processed in the browser and are never uploaded. Saved palettes contain only their names, colors and dates. Browser storage is local to the device and can be cleared in browser settings.

## Deploy

Publish the repository using GitHub Pages from the main branch and root folder. The application has no server-side components.
