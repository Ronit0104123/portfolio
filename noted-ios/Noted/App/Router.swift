import Foundation
import Observation

@Observable
final class Router {
    enum Tab: Hashable { case history, log, insights }

    var tab: Tab = .log
    var showSettings = false
    var showPaywall = false

    /// noted://log, noted://history, noted://insights
    func handle(_ url: URL) {
        guard url.scheme == "noted" else { return }
        switch url.host {
        case "log": tab = .log
        case "history": tab = .history
        case "insights": tab = .insights
        default: break
        }
    }

    /// Picks up a request made by the Control Center control or the "Open Quick Log" shortcut.
    func consumePendingQuickLog() {
        let defaults = AppGroup.defaults
        if defaults.bool(forKey: SettingsKey.pendingOpenLog) {
            defaults.set(false, forKey: SettingsKey.pendingOpenLog)
            showSettings = false
            showPaywall = false
            tab = .log
        }
    }
}
