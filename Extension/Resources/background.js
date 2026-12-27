// Redirects as a search starts loading, usually before the engine's page exists.
// Declarative redirect rules would be faster, but they crash the page in iOS
// Safari when the redirect goes to another site (see webkit.org/b/274759).

// Safari unloads this script when idle, so it can wake after the engine's page has
// opened. By then content.js is redirecting; a second one would break Back.
const MAX_EVENT_AGE_MS = 300;

let settings = browser.storage.local.get(DEFAULT_SETTINGS);
browser.storage.onChanged.addListener(() => {
  settings = browser.storage.local.get(DEFAULT_SETTINGS);
});

browser.webNavigation.onBeforeNavigate.addListener(async ({ url, tabId, frameId, timeStamp }) => {
  if (frameId !== 0 || tabId <= 0) return;

  const target = braveUrlFor(url, await settings);
  if (!target || Date.now() - timeStamp > MAX_EVENT_AGE_MS) return;
  await browser.tabs.update(tabId, { url: target });
});
