(async () => {
  const couldRedirect = braveUrlFor(location.href, { enabled: true, allSearches: true });
  if (!couldRedirect) return;

  // Hide before the first await: the page starts drawing while settings load.
  // Not `visibility`, which would still paint the page's background.
  const { style } = document.documentElement;
  style.setProperty("display", "none", "important");
  style.setProperty("color-scheme", "light dark", "important");

  let target = null;
  try {
    target = braveUrlFor(location.href, await browser.storage.local.get(DEFAULT_SETTINGS));
  } finally {
    if (target) {
      // replace() keeps the original results page out of history, so Back works.
      location.replace(target);
    } else {
      style.removeProperty("display");
      style.removeProperty("color-scheme");
    }
  }
})();
