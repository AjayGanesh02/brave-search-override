(async () => {
  const settings = await browser.storage.local.get(DEFAULT_SETTINGS);
  const target = braveUrlFor(location.href, settings);
  // replace() keeps the original results page out of history, so Back works.
  if (target) location.replace(target);
})();
