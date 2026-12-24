# PocketSprint

A tiny, offline-friendly sprint desk for turning spare minutes into manageable wins. Choose your time and energy, get a matching task, run a timer, and keep a local history.

## Use it

Open `index.html` in a modern browser, or serve the folder locally:

```powershell
python -m http.server 8000
```

Visit http://localhost:8000. No build step, account, API or external assets are required.

## Features

- Time and energy matching across 16 starter tasks
- Searchable, category-filtered task library
- Custom tasks saved in browser storage
- Pause, resume, restart and complete sprint timers
- Local completion history and summary statistics
- Responsive layout and keyboard-accessible controls

## Privacy

Tasks and history are stored in this browser's localStorage. Clearing site data removes them. Data does not sync between devices. Timer sessions end when the dialog is closed or the page is reloaded.

## GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. The site will appear at the repository's Pages URL after deployment.

## Development

The app uses plain HTML, CSS and JavaScript. Run `node --check app.js` to check JavaScript syntax. Serve the directory to test browser interactions.
