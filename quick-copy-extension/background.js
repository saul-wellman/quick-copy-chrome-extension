// Open Quick Copy in a larger, standalone extension window.
// A stored window ID prevents repeated clicks from opening duplicate windows.
chrome.action.onClicked.addListener(async () => {
  const stored = await chrome.storage.local.get("quickCopyWindowId");
  const existingId = stored.quickCopyWindowId;

  if (Number.isInteger(existingId)) {
    try {
      await chrome.windows.get(existingId);
      await chrome.windows.update(existingId, { focused: true });
      return;
    } catch (error) {
      await chrome.storage.local.remove("quickCopyWindowId");
    }
  }

  const created = await chrome.windows.create({
    url: chrome.runtime.getURL("popup.html"),
    type: "popup",
    width: 1240,
    height: 1000,
    focused: true
  });

  if (created && Number.isInteger(created.id)) {
    await chrome.storage.local.set({ quickCopyWindowId: created.id });
  }
});

chrome.windows.onRemoved.addListener(async (windowId) => {
  const stored = await chrome.storage.local.get("quickCopyWindowId");
  if (stored.quickCopyWindowId === windowId) {
    await chrome.storage.local.remove("quickCopyWindowId");
  }
});
