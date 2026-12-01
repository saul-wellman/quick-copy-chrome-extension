# Quick Copy – Saved Phrases

A lightweight Chrome extension for saving frequently used words, phrases, and sentences and copying them with one click.

## Features

- Save words, phrases, and complete sentences.
- Copy any saved item with its own **Copy** button.
- Search saved text.
- Delete entries you no longer need.
- Stores saved entries locally in Chrome using `chrome.storage.local`.
- No account or internet connection is required for normal use.

## Install locally (Developer Mode)

1. Download or clone this repository.
2. Open `chrome://extensions` in Google Chrome.
3. Enable **Developer mode**.
4. Select **Load unpacked**.
5. Choose the repository folder containing `manifest.json`.
6. Pin **Quick Copy – Saved Phrases** from Chrome's Extensions menu.

## Usage

1. Open the pinned Quick Copy extension.
2. Enter a word, phrase, or sentence in the text box.
3. Click **Save text**.
4. Click **Copy** next to any saved item to copy it to your clipboard.
5. Use the search field to find saved items, or the delete button to remove an item.

You can also press **Ctrl + Enter** while focused in the text area to save the current text.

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

Saved phrases are stored in the local Chrome profile through the `storage` extension API. This project does not send saved text to a server.

## Technology

- Chrome Extensions Manifest V3
- HTML
- CSS
- JavaScript
