// Each engine Safari offers as a default. `fromSafari` recognises the tag Apple
// adds to address bar searches, so searches made on the engine's own site (or
// via a Brave bang such as !g) are left alone.
const ENGINES = [
  {
    host: /^www\.google\.com$/,
    path: "/search",
    query: "q",
    fromSafari: (params) => params.get("client") === "safari",
  },
  {
    host: /^duckduckgo\.com$/,
    path: "/",
    query: "q",
    fromSafari: (params) => ["iphone", "ipad", "osx"].includes(params.get("t")),
  },
  {
    host: /^www\.bing\.com$/,
    path: "/search",
    query: "q",
    fromSafari: (params) =>
      /^AP/i.test(params.get("form") ?? params.get("FORM") ?? "") ||
      /^APP/i.test(params.get("PC") ?? params.get("pc") ?? ""),
  },
  {
    host: /^([\w-]+\.)?search\.yahoo\.com$/,
    path: "/search",
    query: "p",
    fromSafari: (params) => /^aapl/i.test(params.get("fr") ?? ""),
  },
  {
    host: /^www\.ecosia\.org$/,
    path: "/search",
    query: "q",
    fromSafari: (params) => /^st_asaf/i.test(params.get("tts") ?? ""),
  },
];

// `instant` uses the declarative rules in rules-*.json, which redirect before the
// engine is contacted. content.js is the fallback when Safari doesn't apply them.
// Keep those rules in step with ENGINES.
const DEFAULT_SETTINGS = { enabled: true, allSearches: false, instant: true };

// Returns the Brave Search URL for a search results URL, or null to leave it alone.
function braveUrlFor(href, settings) {
  if (!settings.enabled) return null;

  const url = new URL(href);
  const engine = ENGINES.find(
    ({ host, path }) => host.test(url.hostname) && url.pathname === path,
  );
  if (!engine) return null;

  const query = url.searchParams.get(engine.query)?.trim();
  if (!query) return null;
  if (!settings.allSearches && !engine.fromSafari(url.searchParams)) return null;

  return `https://search.brave.com/search?q=${encodeURIComponent(query)}`;
}
