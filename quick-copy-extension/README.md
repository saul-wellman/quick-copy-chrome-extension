# Quick Copy – Saved Phrases & Links

Quick Copy is a Chrome extension for keeping frequently used words, phrases, sentences, and website links close at hand. Version 4 opens in a larger standalone window and organises saved items into separate projects.

## Version 4 features

- Opens in a larger standalone window (nominally 1240 × 920 px), instead of the small toolbar popup.
- Five-column saved-items grid with larger, more readable text.
- The layout is designed to show the first 25 items (5 columns × 5 rows) before scrolling; additional items are available by scrolling.
- Create multiple projects, such as Audiobook, Work, Email Replies, or Pronunciation.
- Each project keeps its own text and links, preventing unrelated items from being mixed together.
- Add text snippets, or add named links with Open and Copy URL actions.
- Search within the currently selected project.
- Delete individual items or delete a completed project and all its contents (with a confirmation prompt).
- All data stays in the local Chrome profile.

## Install or update locally

1. Extract or clone this project into a folder on your computer.
2. Open `chrome://extensions` in Chrome.
3. Enable **Developer mode**.
4. For a first installation, choose **Load unpacked** and select the folder containing `manifest.json`.
5. For an existing installation, replace the project files in the same folder that Chrome already loads, then click the extension's **Reload** button.
6. Click the pinned Quick Copy toolbar icon. The extension opens in a larger standalone window.

## Existing saved items

On first launch of v4, existing V1/V2/V3 entries stored under `quickCopyItems` are migrated into a project named **General**. The legacy key is retained as a flattened compatibility backup. Existing saved text and links should remain available after the update.

## Use

- Select a project from **Current project**.
- Click **＋ Add project** to create a new project.
- Use the **Text** tab to add words, phrases, or sentences.
- Use the **Link** tab to save a descriptive name and an `http://` or `https://` URL.
- Use **Delete project** to remove the selected project and all items inside it. At least one project must remain.
- Use the search field to filter the current project's saved items.

## Project structure

```text
quick-copy-chrome-extension/
├── manifest.json
├── background.js
├── popup.html
├── popup.css
├── popup.js
└── README.md
```

## Privacy and storage

The extension uses `chrome.storage.local`. Saved content is not uploaded to a server. The `quickCopyItems` key is maintained as a flat backup for compatibility with older versions; the project-aware data is stored in `quickCopyProjects` and the selected project ID in `quickCopyActiveProjectId`.

## Technology

- Chrome Extensions Manifest V3
- Chrome Action and Windows APIs
- Chrome Storage API
- HTML, CSS, and JavaScript
