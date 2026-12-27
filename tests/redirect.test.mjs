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
