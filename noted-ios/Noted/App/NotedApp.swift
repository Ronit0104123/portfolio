import SwiftData
import SwiftUI

@main
struct NotedApp: App {
    @State private var store = StoreManager()
    @State private var router = Router()

    init() {
        AppSettings.registerFirstLaunch()
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
                .environment(router)
                .preferredColorScheme(.dark)
                .tint(Theme.accent)
                .onOpenURL { router.handle($0) }
        }
        .modelContainer(SharedStore.container)
    }
}
