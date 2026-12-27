const RULESETS = ["address-bar", "all-searches"];

async function applyRulesets({ enabled, allSearches, instant }) {
  const active = allSearches ? "all-searches" : "address-bar";
  const enableRulesetIds = enabled && instant ? [active] : [];
  await browser.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds,
    disableRulesetIds: RULESETS.filter((id) => !enableRulesetIds.includes(id)),
  });
}

(async () => {
  const settings = await browser.storage.local.get(DEFAULT_SETTINGS);
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const input = document.getElementById(key);
    input.checked = settings[key];
    input.addEventListener("change", async () => {
      settings[key] = input.checked;
      await browser.storage.local.set({ [key]: input.checked });
      await applyRulesets(settings);
    });
  }
})();
