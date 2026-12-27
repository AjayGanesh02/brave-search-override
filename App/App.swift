import SwiftUI

@main
struct BraveSearchOverrideApp: App {
    var body: some Scene {
        WindowGroup {
            SetupView()
        }
    }
}

struct SetupView: View {
    private let testSearch = URL(string: "x-web-search://?brave%20search%20override%20test")!

    var body: some View {
        NavigationStack {
            List {
                Section {
                    Label("Open Settings › Apps › Safari › Extensions. On iOS 17 or earlier, Safari is on the main Settings page.", systemImage: "1.circle")
                    Label("Tap Brave Search Override and turn on Allow Extension.", systemImage: "2.circle")
                    Label("Under Permissions, set your search engine's site to Allow.", systemImage: "3.circle")
                } header: {
                    Text("Turn on the extension")
                } footer: {
                    Text("To use it in private tabs, also turn on Allow in Private Browsing.")
                }

                Section {
                    Link("Run a test search in Safari", destination: testSearch)
                } footer: {
                    Text("The results should open on search.brave.com.")
                }

                Section("Good to know") {
                    Text("Safari contacts its own search engine before the extension can redirect, so that engine still receives your search. Suggestions while typing also come from it. DuckDuckGo is a more private choice than Google in Safari's Search Engine setting.")
                    Text("This app is not affiliated with Brave Software.")
                }
            }
            .navigationTitle("Brave Search Override")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}
