import SwiftUI

struct QuickLogGuideView: View {
    @Environment(\.openURL) private var openURL

    var body: some View {
        List {
            Section {
                Text("Log a spend in about 3 seconds without hunting for the app. Pick any (or all) of these.")
                    .foregroundStyle(Theme.secondaryText)
            }

            guide(
                title: "Double-tap the back of your iPhone",
                icon: "hand.tap.fill",
                steps: [
                    "Open the Shortcuts app and tap + to make a new shortcut.",
                    "Add the action “Log Expense” from Noted. Leave Amount and Category empty so it asks you each time.",
                    "Name it “Log Expense” and tap Done.",
                    "Go to Settings → Accessibility → Touch → Back Tap → Double Tap, and pick “Log Expense”.",
                ],
                button: ("Open Shortcuts", "shortcuts://")
            )

            guide(
                title: "Auto-log bank & UPI SMS",
                icon: "message.badge.filled.fill",
                steps: [
                    "Shortcuts → Automation → + → Message.",
                    "Set “Message contains” to debited (make a second one for credited if you want income too). Optionally pick your bank as sender.",
                    "Choose “Run Immediately”, then create a new shortcut.",
                    "Add “Log Expense from Bank SMS” from Noted and set Message to “Shortcut Input”.",
                    "Done. Every bank SMS now becomes an entry, auto-categorised by keyword (Swiggy → Food, Uber → Transport…).",
                ],
                footnote: "Parsing happens on your iPhone. Noted only sees the messages your automation passes to it, and nothing leaves your device.",
                button: ("Open Shortcuts", "shortcuts://")
            )

            guide(
                title: "Control Center & Lock Screen",
                icon: "switch.2",
                steps: [
                    "Swipe down from the top-right to open Control Center, long-press an empty spot and tap “Add a Control”.",
                    "Search for Noted and add “Log Expense”.",
                    "On the Lock Screen: long-press it → Customize → tap a bottom button → choose Noted.",
                ]
            )

            guide(
                title: "Action Button (iPhone 15 Pro and later)",
                icon: "button.horizontal.top.press.fill",
                steps: ["Settings → Action Button → Shortcut → choose “Log Expense” or “Open Quick Log”."]
            )

            guide(
                title: "Siri",
                icon: "waveform",
                steps: [
                    "Say “Log an expense in Noted”. Siri asks the amount and category.",
                    "Ask “How much have I spent in Noted?” for this month's total.",
                ]
            )

            guide(
                title: "Home Screen widget",
                icon: "square.grid.2x2.fill",
                steps: ["Long-press the Home Screen → Edit → Add Widget → Noted. Shows what's left this month and opens the keypad on tap."]
            )
        }
        .navigationTitle("Quick log")
    }

    private func guide(title: String, icon: String, steps: [String], footnote: String? = nil,
                       button: (String, String)? = nil) -> some View {
        Section {
            ForEach(Array(steps.enumerated()), id: \.offset) { index, step in
                HStack(alignment: .top, spacing: 12) {
                    Text("\(index + 1)")
                        .font(.caption.weight(.bold))
                        .foregroundStyle(.black)
                        .frame(width: 22, height: 22)
                        .background(Theme.accent, in: Circle())
                    Text(step).font(.subheadline)
                }
            }
            if let button, let url = URL(string: button.1) {
                Button(button.0) { openURL(url) }.fontWeight(.semibold)
            }
        } header: {
            Label(title, systemImage: icon)
        } footer: {
            if let footnote { Text(footnote) }
        }
    }
}
