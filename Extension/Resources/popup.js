(async () => {
  const settings = await browser.storage.local.get(DEFAULT_SETTINGS);
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const input = document.getElementById(key);
    input.checked = settings[key];
    input.addEventListener("change", () => {
      browser.storage.local.set({ [key]: input.checked });
    });
  }
})();
