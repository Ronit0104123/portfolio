import SwiftUI

struct OnboardingView: View {
    @AppStorage(SettingsKey.hasOnboarded, store: AppGroup.defaults) private var hasOnboarded = false
    @AppStorage(SettingsKey.currencyCode, store: AppGroup.defaults) private var currencyCode = AppSettings.defaultCurrencyCode
    @AppStorage(SettingsKey.monthlyBudget, store: AppGroup.defaults) private var monthlyBudget = 0.0

    @State private var step = 0
    @State private var budgetText = ""
    @State private var showGuide = false
    @FocusState private var budgetFocused: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 24) {
            Spacer()
            switch step {
            case 0: welcome
            case 1: budget
            default: quickLog
            }
            Spacer()
            Button(action: next) {
                Text(step == 2 ? "Start noting" : "Continue")
                    .font(.headline)
                    .foregroundStyle(.black)
                    .frame(maxWidth: .infinity, minHeight: 56)
                    .background(Theme.accent, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            }
            HStack(spacing: 6) {
                ForEach(0..<3) { index in
                    Capsule()
                        .fill(index == step ? Theme.accent : Theme.stroke)
                        .frame(width: index == step ? 20 : 8, height: 8)
                }
            }
            .frame(maxWidth: .infinity)
            .animation(.spring, value: step)
        }
        .padding(24)
        .background(Theme.background.ignoresSafeArea())
        .sheet(isPresented: $showGuide) { NavigationStack { QuickLogGuideView() } }
    }

    private var welcome: some View {
        VStack(alignment: .leading, spacing: 16) {
            Image(systemName: "checkmark.circle.fill")
                .font(.system(size: 64))
                .foregroundStyle(Theme.accent)
            Text("Noted.").font(.system(size: 48, weight: .bold, design: .rounded))
            Text("Log any spend in 3 seconds.\nNever wonder where your money went.")
                .font(.title3)
                .foregroundStyle(Theme.secondaryText)
        }
    }

    private var budget: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Set a monthly budget").font(.largeTitle.bold())
            Text("Optional. Noted tells you how much you can spend per day to stay on track.")
                .foregroundStyle(Theme.secondaryText)
            HStack {
                Text(Money.symbol(for: currencyCode)).font(.title.bold()).foregroundStyle(Theme.secondaryText)
                TextField("20000", text: $budgetText)
                    .keyboardType(.numberPad)
                    .font(.system(size: 40, weight: .bold, design: .rounded))
                    .focused($budgetFocused)
            }
            .padding(16)
            .background(Theme.surface, in: RoundedRectangle(cornerRadius: 16))
            Menu {
                ForEach(["INR", "USD", "EUR", "GBP", "AED", "SGD", "CAD", "AUD"], id: \.self) { code in
                    Button("\(Money.symbol(for: code)) \(Money.currencyName(code))") { currencyCode = code }
                }
            } label: {
                Label("Currency: \(Money.currencyName(currencyCode))", systemImage: "dollarsign.circle")
                    .font(.subheadline)
            }
        }
        .onAppear { budgetFocused = true }
    }

    private var quickLog: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("Log without opening the app").font(.largeTitle.bold())
            VStack(alignment: .leading, spacing: 14) {
                feature("hand.tap.fill", "Double-tap the back of your iPhone")
                feature("message.badge.filled.fill", "Auto-log bank & UPI SMS")
                feature("switch.2", "Control Center & Lock Screen button")
                feature("waveform", "“Hey Siri, log an expense in Noted”")
            }
            Button("Show me how (1 minute)") { showGuide = true }
                .fontWeight(.semibold)
        }
    }

    private func feature(_ icon: String, _ text: String) -> some View {
        HStack(spacing: 14) {
            Image(systemName: icon).foregroundStyle(Theme.accent).frame(width: 28)
            Text(text)
        }
    }

    private func next() {
        if step == 1 {
            budgetFocused = false
            if let value = Double(budgetText.filter(\.isNumber)), value > 0 { monthlyBudget = value }
        }
        if step < 2 {
            withAnimation { step += 1 }
        } else {
            hasOnboarded = true
        }
    }
}
