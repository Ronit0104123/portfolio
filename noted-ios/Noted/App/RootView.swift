import SwiftData
import SwiftUI

struct RootView: View {
    @Environment(Router.self) private var router
    @Environment(StoreManager.self) private var store
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.modelContext) private var context
    @AppStorage(SettingsKey.hasOnboarded, store: AppGroup.defaults) private var hasOnboarded = false
    @State private var refreshID = UUID()

    var body: some View {
        @Bindable var router = router
        Group {
            if hasOnboarded {
                TabView(selection: $router.tab) {
                    HistoryView()
                        .tabItem { Label("History", systemImage: "list.bullet") }
                        .tag(Router.Tab.history)
                    LogView()
                        .tabItem { Label("Log", systemImage: "plus.circle.fill") }
                        .tag(Router.Tab.log)
                    InsightsView()
                        .tabItem { Label("Insights", systemImage: "chart.pie.fill") }
                        .tag(Router.Tab.insights)
                }
                .id(refreshID)
            } else {
                OnboardingView()
            }
        }
        .sheet(isPresented: $router.showSettings) { SettingsView() }
        .sheet(isPresented: $router.showPaywall) { PaywallView() }
        .task {
            CategoryRepository.seedIfNeeded(context)
            await store.start()
        }
        .onChange(of: scenePhase) { _, phase in
            guard phase == .active else { return }
            router.consumePendingQuickLog()
            // Entries added from Back Tap / Siri / SMS were written by another context: re-query.
            if AppGroup.defaults.bool(forKey: SettingsKey.externalChange) {
                AppGroup.defaults.set(false, forKey: SettingsKey.externalChange)
                refreshID = UUID()
            }
            Task { await store.refreshEntitlements() }
        }
    }
}
