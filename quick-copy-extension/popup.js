const PROJECTS_KEY = "quickCopyProjects";
const ACTIVE_PROJECT_KEY = "quickCopyActiveProjectId";
const LEGACY_ITEMS_KEY = "quickCopyItems";

const textInput = document.getElementById("newText");
const linkNameInput = document.getElementById("linkName");
const linkUrlInput = document.getElementById("linkUrl");
const textForm = document.getElementById("textForm");
const linkForm = document.getElementById("linkForm");
const textModeBtn = document.getElementById("textModeBtn");
const linkModeBtn = document.getElementById("linkModeBtn");
const projectSelect = document.getElementById("projectSelect");
const addProjectBtn = document.getElementById("addProjectBtn");
const deleteProjectBtn = document.getElementById("deleteProjectBtn");
const projectForm = document.getElementById("projectForm");
const projectNameInput = document.getElementById("projectName");
const cancelProjectBtn = document.getElementById("cancelProjectBtn");
const activeProjectNameEl = document.getElementById("activeProjectName");
const projectCountEl = document.getElementById("projectCount");
const itemsEl = document.getElementById("items");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const messageEl = document.getElementById("message");

let projects = [];
let activeProjectId = "";
let activeMode = "text";
let messageTimer;

function makeId() {
  return crypto.randomUUID();
}

function normalizeItem(item) {
  if (!item || typeof item !== "object") return null;
  if (item.type === "link" && typeof item.url === "string") {
    const url = normalizeWebUrl(item.url);
    if (!url) return null;
    return {
      id: typeof item.id === "string" ? item.id : makeId(),
      type: "link",
      title: String(item.title || "Untitled link"),
      url
    };
  }
  if (typeof item.text === "string") {
    return {
      id: typeof item.id === "string" ? item.id : makeId(),
      type: "text",
      text: item.text
    };
  }
  return null;
}

function normalizeWebUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl).trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    return parsed.href;
  } catch (error) {
    return null;
  }
}

function getActiveProject() {
  return projects.find(project => project.id === activeProjectId) || projects[0] || null;
}

function getActiveItems() {
  const project = getActiveProject();
  return project ? project.items : [];
}

async function loadState() {
  try {
    const stored = await chrome.storage.local.get({
      [PROJECTS_KEY]: null,
      [ACTIVE_PROJECT_KEY]: null,
      [LEGACY_ITEMS_KEY]: []
    });

    if (Array.isArray(stored[PROJECTS_KEY]) && stored[PROJECTS_KEY].length > 0) {
      projects = stored[PROJECTS_KEY]
        .filter(project => project && typeof project.name === "string")
        .map(project => ({
          id: typeof project.id === "string" ? project.id : makeId(),
          name: project.name.trim() || "Untitled project",
          items: Array.isArray(project.items) ? project.items.map(normalizeItem).filter(Boolean) : []
        }));
    }

    // One-time migration: all existing V1/V2/V3 items are moved into a General project.
    // The legacy key is retained and refreshed as a flat compatibility backup.
    if (projects.length === 0) {
      const legacyItems = Array.isArray(stored[LEGACY_ITEMS_KEY])
        ? stored[LEGACY_ITEMS_KEY].map(normalizeItem).filter(Boolean)
        : [];
      const generalProject = { id: makeId(), name: "General", items: legacyItems };
      projects = [generalProject];
      activeProjectId = generalProject.id;
      await persistState();
    } else {
      activeProjectId = projects.some(project => project.id === stored[ACTIVE_PROJECT_KEY])
        ? stored[ACTIVE_PROJECT_KEY]
        : projects[0].id;
      await persistState();
    }

    renderAll();
  } catch (error) {
    showMessage("Could not load saved projects. Please reload the extension.", true);
  }
}

async function persistState() {
  const flatBackup = projects.flatMap(project =>
    project.items.map(item => ({ ...item, projectName: project.name }))
  );
  await chrome.storage.local.set({
    [PROJECTS_KEY]: projects,
    [ACTIVE_PROJECT_KEY]: activeProjectId,
    [LEGACY_ITEMS_KEY]: flatBackup
  });
}

async function persistAndRender() {
  await persistState();
  renderAll();
}

function showMessage(message, isError = false) {
  clearTimeout(messageTimer);
  messageEl.textContent = message;
  messageEl.classList.toggle("error", isError);
  messageTimer = setTimeout(() => {
    messageEl.textContent = "";
    messageEl.classList.remove("error");
  }, 2600);
}

function setMode(mode) {
  activeMode = mode;
  const isText = mode === "text";
  textForm.hidden = !isText;
  linkForm.hidden = isText;
  textModeBtn.classList.toggle("active", isText);
  linkModeBtn.classList.toggle("active", !isText);
  textModeBtn.setAttribute("aria-selected", String(isText));
  linkModeBtn.setAttribute("aria-selected", String(!isText));
  if (isText) textInput.focus();
  else linkNameInput.focus();
}

function renderProjects() {
  projectSelect.replaceChildren();
  for (const project of projects) {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    option.selected = project.id === activeProjectId;
    projectSelect.append(option);
  }

  const current = getActiveProject();
  activeProjectNameEl.textContent = current ? current.name : "No project";
  projectCountEl.textContent = `${projects.length} project${projects.length === 1 ? "" : "s"}`;
  deleteProjectBtn.disabled = projects.length <= 1;
  deleteProjectBtn.title = projects.length <= 1
    ? "At least one project must remain"
    : `Delete ${current ? current.name : "this project"} and all its saved items`;
}

function renderAll() {
  renderProjects();
  renderItems();
}

function createDeleteButton(item) {
  const remove = document.createElement("button");
  remove.className = "delete-btn";
  remove.type = "button";
  remove.textContent = "Delete";
  remove.title = "Delete this saved item";
  remove.setAttribute("aria-label", "Delete saved item");
  remove.addEventListener("click", async () => {
    const project = getActiveProject();
    if (!project) return;
    project.items = project.items.filter(entry => entry.id !== item.id);
    await persistAndRender();
    showMessage("Item deleted.");
  });
  return remove;
}

async function copyValue(value, button, defaultLabel = "Copy") {
  try {
    await navigator.clipboard.writeText(value);
    button.textContent = "Copied!";
    button.classList.add("copied");
    setTimeout(() => {
      button.textContent = defaultLabel;
      button.classList.remove("copied");
    }, 1100);
  } catch (error) {
    showMessage("Clipboard access failed. Try again.", true);
  }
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
  content.title = item.text;
  main.append(kind, content);

  const actions = document.createElement("div");
  actions.className = "item-actions";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "copy-btn";
  copy.textContent = "Copy";
  copy.title = "Copy the complete saved text";
  copy.addEventListener("click", () => copyValue(item.text, copy, "Copy"));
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
  title.title = item.title;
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
  copy.title = "Copy this URL";
  copy.addEventListener("click", () => copyValue(item.url, copy, "Copy URL"));
  actions.append(open, copy, createDeleteButton(item));

  card.append(main, actions);
  return card;
}

function renderItems() {
  const items = getActiveItems();
  const query = searchEl.value.trim().toLowerCase();
  const filtered = items.filter(item => {
    const searchable = item.type === "link" ? `${item.title} ${item.url}` : item.text;
    return searchable.toLowerCase().includes(query);
  });

  itemsEl.replaceChildren();
  countEl.textContent = `${items.length} item${items.length === 1 ? "" : "s"}`;
  emptyEl.hidden = filtered.length > 0;
  emptyEl.textContent = items.length === 0
    ? "This project is empty. Add your first text or link above."
    : "No matches in this project. Try a different search.";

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
  const project = getActiveProject();
  if (!project) return;
  project.items.unshift({ id: makeId(), type: "text", text });
  await persistAndRender();
  textInput.value = "";
  showMessage("Text saved to this project.");
  textInput.focus();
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
  const project = getActiveProject();
  if (!project) return;
  project.items.unshift({ id: makeId(), type: "link", title, url });
  await persistAndRender();
  linkNameInput.value = "";
  linkUrlInput.value = "";
  showMessage("Link saved to this project.");
  linkNameInput.focus();
}

function showProjectForm(show) {
  projectForm.hidden = !show;
  if (show) {
    projectNameInput.value = "";
    projectNameInput.focus();
  }
}

async function addProject() {
  const name = projectNameInput.value.trim();
  if (!name) {
    showMessage("Please enter a project name.", true);
    projectNameInput.focus();
    return;
  }
  if (projects.some(project => project.name.toLowerCase() === name.toLowerCase())) {
    showMessage("A project with this name already exists.", true);
    projectNameInput.focus();
    return;
  }
  const project = { id: makeId(), name, items: [] };
  projects.unshift(project);
  activeProjectId = project.id;
  searchEl.value = "";
  showProjectForm(false);
  await persistAndRender();
  showMessage(`Project “${name}” created.`);
  setMode("text");
}

async function deleteCurrentProject() {
  const project = getActiveProject();
  if (!project || projects.length <= 1) return;
  const itemCount = project.items.length;
  const confirmed = window.confirm(
    `Delete project “${project.name}” and all ${itemCount} saved item${itemCount === 1 ? "" : "s"} inside it?\n\nThis cannot be undone.`
  );
  if (!confirmed) return;

  const oldName = project.name;
  projects = projects.filter(entry => entry.id !== project.id);
  activeProjectId = projects[0].id;
  searchEl.value = "";
  await persistAndRender();
  showMessage(`Project “${oldName}” and its items were deleted.`);
}

projectSelect.addEventListener("change", async () => {
  activeProjectId = projectSelect.value;
  searchEl.value = "";
  await chrome.storage.local.set({ [ACTIVE_PROJECT_KEY]: activeProjectId });
  renderAll();
  showMessage("");
});
addProjectBtn.addEventListener("click", () => showProjectForm(projectForm.hidden));
cancelProjectBtn.addEventListener("click", () => showProjectForm(false));
projectForm.addEventListener("submit", async event => {
  event.preventDefault();
  await addProject();
});
deleteProjectBtn.addEventListener("click", deleteCurrentProject);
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

loadState();
