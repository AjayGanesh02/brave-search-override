import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = readFileSync(new URL("../Extension/Resources/redirect.js", import.meta.url), "utf8");
const context = vm.createContext({ URL });
vm.runInContext(source, context);

const on = { enabled: true, allSearches: false };
const all = { enabled: true, allSearches: true };
const off = { enabled: false, allSearches: true };
const brave = (query) => `https://search.brave.com/search?q=${query}`;
const redirect = (url, settings = on) => context.braveUrlFor(url, settings);

test("redirects address bar searches from every Safari engine", () => {
  for (const url of [
    "https://www.google.com/search?q=cats&ie=UTF-8&oe=UTF-8&hl=en-us&client=safari",
    "https://duckduckgo.com/?q=cats&t=iphone",
    "https://duckduckgo.com/?q=cats&t=ipad",
    "https://www.bing.com/search?q=cats&form=APIPH1&PC=APPL",
    "https://search.yahoo.com/search?ei=utf-8&fr=aaplw&p=cats",
    "https://uk.search.yahoo.com/search?ei=utf-8&fr=aaplw&p=cats",
    "https://www.ecosia.org/search?tts=st_asaf_iphone&q=cats",
  ]) {
    assert.equal(redirect(url), brave("cats"), url);
  }
});

test("keeps special characters intact", () => {
  assert.equal(
    redirect("https://www.google.com/search?q=c%2B%2B+%26+c%23+50%25+caf%C3%A9&client=safari"),
    brave("c%2B%2B%20%26%20c%23%2050%25%20caf%C3%A9"),
  );
});

test("leaves on-site searches alone unless every search is redirected", () => {
  const url = "https://www.google.com/search?q=cats";
  assert.equal(redirect(url), null);
  assert.equal(redirect(url, all), brave("cats"));
});

test("ignores pages that are not searches", () => {
  for (const url of [
    "https://www.google.com/search?client=safari",
    "https://www.google.com/search?q=+&client=safari",
    "https://www.google.com/maps?q=cats&client=safari",
    "https://duckduckgo.com/about?q=cats",
    "https://search.yahoo.com.example.com/search?p=cats&fr=aaplw",
    "https://search.brave.com/search?q=cats",
  ]) {
    assert.equal(redirect(url, all), null, url);
  }
});

test("does nothing when turned off", () => {
  assert.equal(redirect("https://www.google.com/search?q=cats&client=safari", off), null);
});

const loadRules = (name) =>
  JSON.parse(readFileSync(new URL(`../Extension/Resources/${name}.json`, import.meta.url), "utf8"));
const addressBarRules = loadRules("rules-address-bar");
const allSearchesRules = loadRules("rules-all-searches");

// Mirrors how browsers apply regexSubstitution.
function applyRules(rules, url) {
  for (const { action, condition } of rules) {
    const filter = new RegExp(condition.regexFilter);
    // Only the matched text is replaced, so a filter must cover the whole URL.
    if (filter.test(url)) return url.replace(filter, action.redirect.regexSubstitution.replace(/\\(\d)/g, "$$$1"));
  }
  return null;
}

test("instant rules redirect the same searches as the fallback", () => {
  for (const [url, tagged] of [
    ["https://www.google.com/search?q=cats&ie=UTF-8&hl=en-us&client=safari", true],
    ["https://www.google.com/search?client=safari&hl=en&q=cats&ie=UTF-8", true],
    ["https://duckduckgo.com/?q=cats&t=iphone", true],
    ["https://duckduckgo.com/?t=ipad&q=cats", true],
    ["https://www.bing.com/search?q=cats&form=APIPH1&PC=APPL", true],
    ["https://www.bing.com/search?PC=APPL&q=cats", true],
    ["https://search.yahoo.com/search?ei=utf-8&fr=aaplw&p=cats", true],
    ["https://uk.search.yahoo.com/search?p=cats&fr=aaplw", true],
    ["https://www.ecosia.org/search?tts=st_asaf_iphone&q=cats", true],
    ["https://www.google.com/search?q=cats", false],
    ["https://duckduckgo.com/?q=cats&ia=web", false],
  ]) {
    assert.equal(applyRules(addressBarRules, url), tagged ? brave("cats") : null, url);
    assert.equal(redirect(url), tagged ? brave("cats") : null, url);
    assert.equal(applyRules(allSearchesRules, url), brave("cats"), url);
  }
});

test("instant rules ignore other pages and keep encoding", () => {
  for (const url of [
    "https://www.google.com/search?oq=cats&client=safari",
    "https://www.google.com/maps?q=cats&client=safari",
    "https://example.com/?u=https://www.google.com/search?q=cats&client=safari",
    "https://search.brave.com/search?q=cats&client=safari",
  ]) {
    assert.equal(applyRules([...addressBarRules, ...allSearchesRules], url), null, url);
  }
  assert.equal(
    applyRules(addressBarRules, "https://www.google.com/search?q=c%2B%2B+%26+caf%C3%A9&client=safari"),
    brave("c%2B%2B+%26+caf%C3%A9"),
  );
});

test("instant rules only use regex syntax Safari supports", () => {
  for (const { condition } of [...addressBarRules, ...allSearchesRules]) {
    assert.doesNotMatch(condition.regexFilter, /\||\{|\(\?|\\[a-z\d]/i, condition.regexFilter);
    assert.deepEqual(condition.resourceTypes, ["main_frame"]);
  }
});
