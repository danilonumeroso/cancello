# Cancello

Vibe-coded website blocker extension for chromium-based browsers. No ads, no
overly complicated features. Just a list of websites you open too often and wish
you didn't.

Built on Manifest V3, like BlockSite but minimal and account-free.

The name is Italian for *gate*: the entrance you decide to keep shut.

## Install in Brave

1. Open `brave://extensions`
2. Enable **"Developer mode"** (top right)
3. Click **"Load unpacked"**
4. Select this folder (`block_site`)

The 🚪 icon shows up in the toolbar. Click it to manage your list of sites.

> Same on Chrome: `chrome://extensions`, identical steps.

## Usage

- Click the icon → type a domain (e.g. `facebook.com`) → **Block**
- Subdomains are covered too (`m.facebook.com`, etc.)
- Visiting a blocked site redirects you to a "Site blocked" page
- To unblock: open the extension and hit **Remove**

The list is saved in `chrome.storage.sync`, so it syncs across the devices where
you use the same browser profile.

## Files

| File | Role |
|------|------|
| `manifest.json` | Extension configuration and permissions |
| `background.js` | Service worker: turns the list into `declarativeNetRequest` rules |
| `options.html` / `options.js` | UI to manage the blocklist (popup + options page) |
| `blocked.html` | Page shown when a site is blocked |

## How it works (in short)

Blocking uses the **`declarativeNetRequest`** API: the extension hands the browser
a set of rules and the browser blocks/redirects the requests at the network level,
efficiently and without reading your browsing history.
