<img src="assets/icon.svg" width="64" height="64" alt="">

# Brave Search Override

A free iOS Safari extension that sends address bar searches to [Brave Search](https://search.brave.com), which Safari doesn't offer as a search engine. Not affiliated with Brave Software.

It works with Safari's search engine set to Google, DuckDuckGo, Bing, Yahoo or Ecosia. There are no accounts, analytics or servers.

## How it works

When Safari starts loading a search on its default engine, the extension's background script sends the tab to the same search on Brave instead. Safari unloads that script when it's idle, so if it wakes too late, a content script hides the engine's page and does the redirect.

By default it only redirects URLs carrying the tag Safari adds to address bar searches (for example `client=safari` on Google). Searching on google.com itself, or using a Brave bang like `!g`, still works. The extension's popup in Safari can redirect every search instead, or turn redirecting off.

Your default engine still supplies the suggestions while you type, and it may receive the search before the redirect. DuckDuckGo is a more private default than Google.

## Get the app

iOS only installs Safari extensions inside an app, and apps can only be built on macOS.

**Without a Mac:** push this repo to GitHub. The [Build workflow](.github/workflows/build.yml) builds the app on a Mac runner. Download the `BraveSearchOverride` artifact from the run and unzip it to get `BraveSearchOverride.ipa`. The IPA is unsigned, so sign and install it with your Apple ID using [Sideloadly](https://sideloadly.io) or [SideStore](https://sidestore.io). Keep app extensions (PlugIns) when asked.

**With a Mac:** run `brew install xcodegen && xcodegen`, open `BraveSearchOverride.xcodeproj`, choose your team for both targets, and run it on your iPhone. If the bundle identifier is taken, change it for both targets in `project.yml`.

With a free Apple ID, apps stop working after 7 days unless refreshed. Sideloadly and SideStore can refresh them automatically. TestFlight and the App Store need a paid Apple Developer account.

## Turn it on

1. In Settings › General › VPN & Device Management, trust your Apple ID. If asked, also turn on Developer Mode in Settings › Privacy & Security.
2. Open Settings › Apps › Safari › Extensions › Brave Search Override (iOS 17 and earlier: Settings › Safari › Extensions) and turn on **Allow Extension**.
3. Under Permissions, set your search engine's site to **Allow**.
4. Search from Safari's address bar.

If a search isn't redirected, turn on **Redirect every search** in the extension's popup. If that fixes it, Safari's tag for that engine has changed: update `fromSafari` in [`redirect.js`](Extension/Resources/redirect.js).

## Development

Redirect rules are in `Extension/Resources/redirect.js`. Test them on any OS with `node --test tests/*.test.mjs`.

Don't switch to `declarativeNetRequest` redirects without testing on a device. They're faster, but on iOS they sometimes fail with "A problem repeatedly occurred" when redirecting to another site.
