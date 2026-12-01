const STORAGE_KEY = "quickCopyItems";
const textInput = document.getElementById("newText");
const saveBtn = document.getElementById("saveBtn");
const itemsEl = document.getElementById("items");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const messageEl = document.getElementById("message");

let savedItems = [];

async function loadItems() {
  const result = await chrome.storage.local.get({ [STORAGE_KEY]: [] });
  savedItems = result[STORAGE_KEY];
  renderItems();
}

async function persistItems() {
  await chrome.storage.local.set({ [STORAGE_KEY]: savedItems });
  renderItems();
}

function renderItems() {
  const query = searchEl.value.trim().toLowerCase();
  const filtered = savedItems.filter(item => item.text.toLowerCase().includes(query));
  itemsEl.replaceChildren();
  countEl.textContent = savedItems.length;
  emptyEl.hidden = filtered.length > 0;
  emptyEl.textContent = savedItems.length === 0
    ? "No saved text yet. Add your first phrase above."
    : "No matches. Try a different search.";

  for (const item of filtered) {
    const row = document.createElement("div");
    row.className = "item";

    const text = document.createElement("div");
    text.className = "item-text";
    text.textContent = item.text;

    const copy = document.createElement("button");
    copy.className = "copy-btn";
    copy.textContent = "Copy";
    copy.title = "Copy this text";
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(item.text);
        copy.textContent = "Copied!";
        copy.classList.add("copied");
        setTimeout(() => {
          copy.textContent = "Copy";
          copy.classList.remove("copied");
        }, 1100);
      } catch (error) {
        copy.textContent = "Failed";
      }
    });

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "✕";
    remove.title = "Delete this saved text";
    remove.setAttribute("aria-label", "Delete saved text");
    remove.addEventListener("click", async () => {
      savedItems = savedItems.filter(entry => entry.id !== item.id);
      await persistItems();
    });

    row.append(text, copy, remove);
    itemsEl.append(row);
  }
}

async function addItem() {
  const text = textInput.value.trim();
  if (!text) {
    messageEl.textContent = "Please enter some text first.";
    return;
  }
  savedItems.unshift({ id: crypto.randomUUID(), text });
  await persistItems();
  textInput.value = "";
  messageEl.textContent = "Saved successfully.";
  textInput.focus();
  setTimeout(() => { messageEl.textContent = ""; }, 1600);
}

saveBtn.addEventListener("click", addItem);
textInput.addEventListener("keydown", event => {
  if (event.ctrlKey && event.key === "Enter") addItem();
});
searchEl.addEventListener("input", renderItems);

loadItems();
