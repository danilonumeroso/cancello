// Service worker: keeps the browser's blocking rules in sync with the
// blocklist stored in chrome.storage.sync.

const RULE_PRIORITY = 1;

async function getBlocklist() {
  const { blocklist = [] } = await chrome.storage.sync.get("blocklist");
  return blocklist;
}

// Turn the list of domains into declarativeNetRequest rules.
// Each blocked site is redirected to blocked.html (with the domain in the query).
// The urlFilter "||domain^" matches the domain and all its subdomains.
function buildRules(blocklist) {
  return blocklist.map((domain, i) => ({
    id: i + 1,
    priority: RULE_PRIORITY,
    action: {
      type: "redirect",
      redirect: {
        extensionPath: "/blocked.html?d=" + encodeURIComponent(domain)
      }
    },
    condition: {
      urlFilter: "||" + domain + "^",
      resourceTypes: ["main_frame"]
    }
  }));
}

// Replace all dynamic rules with the current ones.
async function syncRules() {
  const blocklist = await getBlocklist();
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map((r) => r.id),
    addRules: buildRules(blocklist)
  });
}

chrome.runtime.onInstalled.addListener(syncRules);
chrome.runtime.onStartup.addListener(syncRules);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.blocklist) syncRules();
});
