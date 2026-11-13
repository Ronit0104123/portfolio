import AppIntents
import SwiftUI
import WidgetKit

/// Control Center / Lock Screen / Action Button control that jumps to the keypad.
struct QuickLogControl: ControlWidget {
    static let kind = "com.ronitjain.noted.quicklog"

    var body: some ControlWidgetConfiguration {
        StaticControlConfiguration(kind: Self.kind) {
            ControlWidgetButton(action: OpenQuickLogIntent()) {
                Label("Log Expense", systemImage: "plus.circle.fill")
            }
        }
        .displayName("Log Expense")
        .description("Open Noted straight to the keypad.")
    }
}
