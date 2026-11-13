import StoreKit
import SwiftData
import SwiftUI
import WidgetKit

enum Links {
    // Hosted on your portfolio site (see src/app/noted in the repo).
    static let privacy = URL(string: "https://ronitjain.dev/noted/privacy")!
    static let terms = URL(string: "https://ronitjain.dev/noted/terms")!
    static let support = URL(string: "https://ronitjain.dev/noted/support")!
}

struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.modelContext) private var context
    @Environment(\.requestReview) private var requestReview
    @Environment(StoreManager.self) private var store
    @Query(sort: \Expense.date, order: .reverse) private var expenses: [Expense]

    @AppStorage(SettingsKey.currencyCode, store: AppGroup.defaults) private var currencyCode = AppSettings.defaultCurrencyCode
    @AppStorage(SettingsKey.monthlyBudget, store: AppGroup.defaults) private var monthlyBudget = 0.0
    @AppStorage(SettingsKey.cycleStartDay, store: AppGroup.defaults) private var cycleStartDay = 1
    @AppStorage(SettingsKey.remindersOn, store: AppGroup.defaults) private var remindersOn = false
    @AppStorage(SettingsKey.reminderTime, store: AppGroup.defaults) private var reminderTime = 21 * 60.0

    @State private var shareFile: ShareFile?
    @State private var confirmWipe = false
    @State private var reminderDenied = false
    @State private var showPaywall = false

    var body: some View {
        NavigationStack {
            Form {
                proSection

                Section("Quick log") {
                    NavigationLink {
                        QuickLogGuideView()
                    } label: {
                        Label("Back Tap, Action Button, SMS & Siri", systemImage: "bolt.fill")
                    }
                }

                Section("Budget") {
                    HStack {
                        Text("Monthly budget")
                        Spacer()
                        TextField("Not set", value: $monthlyBudget, format: .number)
                            .keyboardType(.numberPad)
                            .multilineTextAlignment(.trailing)
                            .frame(width: 140)
                    }
                    Picker(selection: $cycleStartDay) {
                        ForEach(1...28, id: \.self) { Text(ordinal($0)).tag($0) }
                    } label: {
                        VStack(alignment: .leading) {
                            Text("Month starts on")
                            Text("Pick your salary day to track pay-to-pay").font(.caption).foregroundStyle(Theme.secondaryText)
                        }
                    }
                }

                Section("General") {
                    NavigationLink {
                        CurrencyPickerView(selection: $currencyCode)
                    } label: {
                        LabeledContent("Currency", value: "\(Money.symbol(for: currencyCode)) \(currencyCode)")
                    }
                    NavigationLink("Categories") { CategoriesView() }
                    Toggle("Daily reminder", isOn: $remindersOn)
                    if remindersOn {
                        DatePicker("Remind me at", selection: reminderDate, displayedComponents: .hourAndMinute)
                    }
                }

                Section("Data") {
                    Button {
                        if store.isPro { exportCSV() } else { showPaywall = true }
                    } label: {
                        Label(store.isPro ? "Export CSV" : "Export CSV (Pro)", systemImage: "square.and.arrow.up")
                    }
                    Button("Delete all entries", role: .destructive) { confirmWipe = true }
                }

                Section("About") {
                    Button("Rate Noted") { requestReview() }
                    Link("Contact support", destination: Links.support)
                    Link("Privacy Policy", destination: Links.privacy)
                    Link("Terms of Use", destination: Links.terms)
                    LabeledContent("Version", value: Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String ?? "1.0")
                }
            }
            .navigationTitle("Settings")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Done") { dismiss() } } }
            .sheet(item: $shareFile) { ActivityView(items: [$0.url]) }
            .sheet(isPresented: $showPaywall) { PaywallView() }
            .confirmationDialog("Delete every entry? This can't be undone.", isPresented: $confirmWipe, titleVisibility: .visible) {
                Button("Delete all", role: .destructive, action: wipe)
            }
            .alert("Notifications are off", isPresented: $reminderDenied) {
                Button("Open Settings") {
                    if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
                }
                Button("Cancel", role: .cancel) {}
            } message: {
                Text("Allow notifications for Noted in iOS Settings to get a daily reminder.")
            }
            .onChange(of: remindersOn) { _, on in Task { await updateReminder(on: on) } }
            .onChange(of: reminderTime) { _, _ in Task { await updateReminder(on: remindersOn) } }
            .onChange(of: monthlyBudget) { _, _ in WidgetCenter.shared.reloadAllTimelines() }
            .onChange(of: cycleStartDay) { _, _ in WidgetCenter.shared.reloadAllTimelines() }
            .onChange(of: currencyCode) { _, _ in WidgetCenter.shared.reloadAllTimelines() }
        }
    }

    @ViewBuilder private var proSection: some View {
        Section {
            if store.hasPurchasedPro {
                Label("Noted Pro is active. Thank you!", systemImage: "checkmark.seal.fill")
                    .foregroundStyle(Theme.accent)
            } else {
                Button { showPaywall = true } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("Upgrade to Noted Pro").font(.headline).foregroundStyle(.white)
                        Text(ProAccess.trialActive
                             ? "Pro is free for \(ProAccess.trialDaysLeft) more day\(ProAccess.trialDaysLeft == 1 ? "" : "s")"
                             : "Insights, projections and CSV export")
                            .font(.footnote)
                            .foregroundStyle(Theme.accent)
                    }
                }
                Button("Restore Purchases") { Task { await store.restore() } }
            }
        }
    }

    private var reminderDate: Binding<Date> {
        Binding {
            Calendar.current.startOfDay(for: .now).addingTimeInterval(reminderTime * 60)
        } set: { date in
            let parts = Calendar.current.dateComponents([.hour, .minute], from: date)
            reminderTime = Double((parts.hour ?? 21) * 60 + (parts.minute ?? 0))
        }
    }

    private func updateReminder(on: Bool) async {
        guard on else { ReminderScheduler.cancel(); return }
        let minutes = Int(reminderTime)
        let granted = await ReminderScheduler.schedule(hour: minutes / 60, minute: minutes % 60)
        if !granted {
            remindersOn = false
            reminderDenied = true
        }
    }

    private func exportCSV() {
        if let url = try? CSVExporter.makeFile(expenses: expenses, currencyCode: currencyCode) {
            shareFile = ShareFile(url: url)
        }
    }

    private func wipe() {
        try? context.delete(model: Expense.self)
        try? context.save()
        WidgetCenter.shared.reloadAllTimelines()
    }

    private func ordinal(_ n: Int) -> String {
        let formatter = NumberFormatter()
        formatter.numberStyle = .ordinal
        return formatter.string(from: NSNumber(value: n)) ?? "\(n)"
    }
}

struct CurrencyPickerView: View {
    @Binding var selection: String
    @Environment(\.dismiss) private var dismiss
    @State private var search = ""

    private static let popular = ["INR", "USD", "EUR", "GBP", "AED", "SGD", "CAD", "AUD", "JPY"]
    private static let all = Locale.commonISOCurrencyCodes

    private var results: [String] {
        guard !search.isEmpty else { return Self.all }
        return Self.all.filter {
            $0.localizedCaseInsensitiveContains(search) || Money.currencyName($0).localizedCaseInsensitiveContains(search)
        }
    }

    var body: some View {
        List {
            if search.isEmpty {
                Section("Popular") { ForEach(Self.popular, id: \.self, content: row) }
            }
            Section("All currencies") { ForEach(results, id: \.self, content: row) }
        }
        .searchable(text: $search)
        .navigationTitle("Currency")
    }

    private func row(_ code: String) -> some View {
        Button {
            selection = code
            dismiss()
        } label: {
            HStack {
                Text(Money.symbol(for: code)).frame(width: 40, alignment: .leading)
                Text(Money.currencyName(code)).foregroundStyle(.white)
                Spacer()
                if code == selection { Image(systemName: "checkmark").foregroundStyle(Theme.accent) }
            }
        }
    }
}
