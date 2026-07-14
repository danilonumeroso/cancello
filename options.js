// Blocklist management UI. Reads/writes chrome.storage.sync; the service
// worker (background.js) reacts to changes and updates the blocking rules.

const form = document.getElementById("form");
const input = document.getElementById("domain");
const listEl = document.getElementById("list");
const countEl = document.getElementById("count");

// Normalize the input into a clean domain: strip protocol, "www." and path.
function normalize(raw) {
  let d = (raw || "").trim().toLowerCase();
  if (!d) return null;
  d = d.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0].split("?")[0];
  // Must look like a domain (contains at least one dot, no whitespace).
  if (!d || /\s/.test(d) || !d.includes(".")) return null;
  return d;
}

async function getBlocklist() {
  const { blocklist = [] } = await chrome.storage.sync.get("blocklist");
  return blocklist;
}

function render(blocklist) {
  listEl.innerHTML = "";
  if (blocklist.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No blocked sites yet.";
    listEl.append(li);
  } else {
    for (const domain of blocklist) {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = domain;
      const btn = document.createElement("button");
      btn.className = "remove";
      btn.textContent = "Remove";
      btn.addEventListener("click", () => remove(domain));
      li.append(span, btn);
      listEl.append(li);
    }
  }
  countEl.textContent = blocklist.length
    ? blocklist.length + (blocklist.length === 1 ? " site blocked" : " sites blocked")
    : "";
}

async function add(e) {
  e.preventDefault();
  const domain = normalize(input.value);
  if (!domain) {
    input.focus();
    return;
  }
  const blocklist = await getBlocklist();
  if (!blocklist.includes(domain)) {
    blocklist.push(domain);
    blocklist.sort();
    await chrome.storage.sync.set({ blocklist });
  }
  input.value = "";
  input.focus();
}

async function remove(domain) {
  const blocklist = await getBlocklist();
  await chrome.storage.sync.set({ blocklist: blocklist.filter((d) => d !== domain) });
}

// Re-render when the list changes (even from another tab/device).
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.blocklist) render(changes.blocklist.newValue || []);
});

form.addEventListener("submit", add);
getBlocklist().then(render);
