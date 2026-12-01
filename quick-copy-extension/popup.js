const STORAGE_KEY = "quickCopyItems";
const textInput = document.getElementById("newText");
const linkNameInput = document.getElementById("linkName");
const linkUrlInput = document.getElementById("linkUrl");
const textForm = document.getElementById("textForm");
const linkForm = document.getElementById("linkForm");
const textModeBtn = document.getElementById("textModeBtn");
const linkModeBtn = document.getElementById("linkModeBtn");
const itemsEl = document.getElementById("items");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const messageEl = document.getElementById("message");

let savedItems = [];
let activeMode = "text";
let messageTimer;

async function loadItems() {
  try {
    const result = await chrome.storage.local.get({ [STORAGE_KEY]: [] });
    // Keep compatibility with the original version, which stored entries as { id, text }.
    savedItems = (Array.isArray(result[STORAGE_KEY]) ? result[STORAGE_KEY] : [])
      .map(item => {
        if (item && item.type === "link" && typeof item.url === "string") {
          return {
            id: item.id || crypto.randomUUID(),
            type: "link",
            title: String(item.title || "Untitled link"),
            url: item.url
          };
        }
        if (item && typeof item.text === "string") {
          return {
            id: item.id || crypto.randomUUID(),
            type: "text",
            text: item.text
          };
        }
        return null;
      })
      .filter(Boolean);
    await chrome.storage.local.set({ [STORAGE_KEY]: savedItems });
    renderItems();
  } catch (error) {
    showMessage("Could not load saved items. Please reload the extension.", true);
  }
}

async function persistItems() {
  await chrome.storage.local.set({ [STORAGE_KEY]: savedItems });
  renderItems();
}

function showMessage(message, isError = false) {
  clearTimeout(messageTimer);
  messageEl.textContent = message;
  messageEl.classList.toggle("error", isError);
  messageTimer = setTimeout(() => {
    messageEl.textContent = "";
    messageEl.classList.remove("error");
  }, 2200);
}

function setMode(mode) {
  activeMode = mode;
  const textActive = mode === "text";
  textForm.hidden = !textActive;
  linkForm.hidden = textActive;
  textModeBtn.classList.toggle("active", textActive);
  linkModeBtn.classList.toggle("active", !textActive);
  textModeBtn.setAttribute("aria-selected", String(textActive));
  linkModeBtn.setAttribute("aria-selected", String(!textActive));
  showMessage("");
  if (textActive) textInput.focus();
  else linkNameInput.focus();
}

async function copyValue(value, button, successLabel = "Copied!") {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = successLabel;
    button.classList.add("copied");
    setTimeout(() => {
      button.textContent = button.dataset.defaultLabel || "Copy";
      button.classList.remove("copied");
    }, 1100);
  } catch (error) {
    showMessage("Clipboard access failed. Try again.", true);
  }
}

function createDeleteButton(item) {
  const remove = document.createElement("button");
  remove.className = "delete-btn";
  remove.type = "button";
  remove.textContent = "Delete";
  remove.title = "Delete this saved item";
  remove.setAttribute("aria-label", "Delete saved item");
  remove.addEventListener("click", async () => {
    savedItems = savedItems.filter(entry => entry.id !== item.id);
    await persistItems();
    showMessage("Item deleted.");
  });
  return remove;
}

function createTextCard(item) {
  const card = document.createElement("article");
  card.className = "item";

  const main = document.createElement("div");
  main.className = "item-main";
  const kind = document.createElement("span");
  kind.className = "item-kind";
  kind.textContent = "Text";
  const content = document.createElement("div");
  content.className = "item-text";
  content.textContent = item.text;
  main.append(kind, content);

  const actions = document.createElement("div");
  actions.className = "item-actions";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "copy-btn";
  copy.textContent = "Copy";
  copy.dataset.defaultLabel = "Copy";
  copy.title = "Copy this text";
  copy.addEventListener("click", () => copyValue(item.text, copy));
  actions.append(copy, createDeleteButton(item));

  card.append(main, actions);
  return card;
}

function createLinkCard(item) {
  const card = document.createElement("article");
  card.className = "item link-item";

  const main = document.createElement("div");
  main.className = "item-main";
  const kind = document.createElement("span");
  kind.className = "item-kind";
  kind.textContent = "Link";
  const title = document.createElement("span");
  title.className = "item-title";
  title.textContent = item.title;
  const url = document.createElement("a");
  url.className = "item-url";
  url.href = item.url;
  url.target = "_blank";
  url.rel = "noopener noreferrer";
  url.textContent = item.url;
  url.title = item.url;
  main.append(kind, title, url);

  const actions = document.createElement("div");
  actions.className = "item-actions";
  const open = document.createElement("a");
  open.className = "open-btn";
  open.textContent = "Open";
  open.href = item.url;
  open.target = "_blank";
  open.rel = "noopener noreferrer";
  open.title = `Open ${item.title}`;

  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "copy-btn";
  copy.textContent = "Copy URL";
  copy.dataset.defaultLabel = "Copy URL";
  copy.title = "Copy this URL";
  copy.addEventListener("click", () => copyValue(item.url, copy));
  actions.append(open, copy, createDeleteButton(item));

  card.append(main, actions);
  return card;
}

function renderItems() {
  const query = searchEl.value.trim().toLowerCase();
  const filtered = savedItems.filter(item => {
    const searchable = item.type === "link"
      ? `${item.title} ${item.url}`
      : item.text;
    return searchable.toLowerCase().includes(query);
  });

  itemsEl.replaceChildren();
  countEl.textContent = savedItems.length;
  emptyEl.hidden = filtered.length > 0;
  emptyEl.textContent = savedItems.length === 0
    ? "No saved items yet. Add your first text or link above."
    : "No matches. Try a different search.";

  for (const item of filtered) {
    itemsEl.append(item.type === "link" ? createLinkCard(item) : createTextCard(item));
  }
}

async function addText() {
  const text = textInput.value.trim();
  if (!text) {
    showMessage("Please enter some text first.", true);
    textInput.focus();
    return;
  }
  savedItems.unshift({ id: crypto.randomUUID(), type: "text", text });
  await persistItems();
  textInput.value = "";
  showMessage("Text saved.");
  textInput.focus();
}

function normalizeWebUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch (error) {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  return parsed.href;
}

async function addLink() {
  const title = linkNameInput.value.trim();
  const rawUrl = linkUrlInput.value.trim();
  if (!title) {
    showMessage("Please enter a name for this link.", true);
    linkNameInput.focus();
    return;
  }
  const url = normalizeWebUrl(rawUrl);
  if (!url) {
    showMessage("Enter a valid website URL starting with http:// or https://.", true);
    linkUrlInput.focus();
    return;
  }
  savedItems.unshift({ id: crypto.randomUUID(), type: "link", title, url });
  await persistItems();
  linkNameInput.value = "";
  linkUrlInput.value = "";
  showMessage("Link saved.");
  linkNameInput.focus();
}

textModeBtn.addEventListener("click", () => setMode("text"));
linkModeBtn.addEventListener("click", () => setMode("link"));
textForm.addEventListener("submit", async event => {
  event.preventDefault();
  await addText();
});
linkForm.addEventListener("submit", async event => {
  event.preventDefault();
  await addLink();
});
textInput.addEventListener("keydown", event => {
  if (event.ctrlKey && event.key === "Enter") {
    event.preventDefault();
    addText();
  }
});
searchEl.addEventListener("input", renderItems);

loadItems();
