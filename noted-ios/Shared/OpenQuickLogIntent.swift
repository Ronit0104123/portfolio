import AppIntents
import Foundation

/// Opens the app on the keypad. Lives in both targets so the Control Center
/// control and the widgets can trigger it.
struct OpenQuickLogIntent: AppIntent {
    static let title: LocalizedStringResource = "Open Quick Log"
    static let openAppWhenRun: Bool = true

    func perform() async throws -> some IntentResult {
        AppGroup.defaults.set(true, forKey: SettingsKey.pendingOpenLog)
        return .result()
    }
}
