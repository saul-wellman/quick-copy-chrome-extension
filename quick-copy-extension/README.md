# Quick Copy – Saved Phrases & Links

A compact Google Chrome extension for keeping frequently used text and named website links close at hand.

## Features

- Save words, phrases, and complete sentences.
- Each saved text card has a **Copy** button.
- Save website links with a custom name.
- **Open** a saved website or **Copy URL** with one click.
- Search across saved text, link names, and URLs.
- Delete saved items.
- Three-column saved-item layout in a larger popup to reduce scrolling.
- Stores data locally in the Chrome profile using `chrome.storage.local`.
- Existing text entries from version 1 are retained when upgrading.

## Install or update locally (Developer Mode)

1. Download or clone this repository.
2. Open `chrome://extensions` in Google Chrome.
3. Enable **Developer mode**.
4. For a new installation, click **Load unpacked** and choose this folder (the one containing `manifest.json`).
5. For an existing installation, click the **Reload** icon on the Quick Copy extension card after replacing the files.
6. Pin Quick Copy from Chrome's Extensions menu.

## Usage

### Save text

1. Select the **Text** tab.
2. Enter a word, phrase, or sentence.
3. Click **Save text** or press **Ctrl + Enter**.
4. Click **Copy** on its saved card whenever you need it.

### Save a named link

1. Select the **Link** tab.
2. Enter a name, such as `CAMB.AI Portal`.
3. Enter the website URL, beginning with `https://` or `http://`.
4. Click **Save link**.
5. Use **Open** to visit the website or **Copy URL** to copy its address.

Use the search field to find either saved text or links. The delete button removes an item from your saved list.

## Project structure

```text
quick-copy-chrome-extension/
├── manifest.json
├── popup.html
├── popup.css
├── popup.js
└── README.md
```

## Data storage and privacy

Saved items are stored in the local Chrome profile through the `chrome.storage.local` API. This extension does not send saved text or links to a server.

## Technology

- Chrome Extensions Manifest V3
- HTML
- CSS
- JavaScript
