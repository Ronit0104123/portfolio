import StoreKit
import SwiftUI

struct PaywallView: View {
    @Environment(StoreManager.self) private var store
    @Environment(\.dismiss) private var dismiss
    @State private var selectedID = StoreManager.lifetimeID

    private struct Feature: Identifiable {
        let icon: String
        let text: String
        var id: String { text }
    }

    private let features = [
        Feature(icon: "chart.pie.fill", text: "Spending breakdown by category"),
        Feature(icon: "chart.bar.fill", text: "Daily trends and month-end projection"),
        Feature(icon: "arrow.left.arrow.right", text: "Compare months and browse past cycles"),
        Feature(icon: "square.and.arrow.up", text: "Export everything to CSV"),
        Feature(icon: "heart.fill", text: "Support an indie developer"),
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 22) {
                HStack {
                    Spacer()
                    Button { dismiss() } label: {
                        Image(systemName: "xmark").font(.title3).foregroundStyle(Theme.secondaryText)
                    }
                    .accessibilityLabel("Close")
                }

                VStack(alignment: .leading, spacing: 8) {
                    Text("Noted Pro").font(.system(size: 40, weight: .bold, design: .rounded))
                    Text("Know exactly where your money goes.").foregroundStyle(Theme.secondaryText)
                    if store.hasPurchasedPro {
                        Text("Pro is active. Thank you!").foregroundStyle(Theme.accent).fontWeight(.semibold)
                    } else if ProAccess.trialActive {
                        Text("Pro is unlocked free for \(ProAccess.trialDaysLeft) more day\(ProAccess.trialDaysLeft == 1 ? "" : "s"). Keep it forever:")
                            .foregroundStyle(Theme.accent)
                            .fontWeight(.semibold)
                    }
                }

                VStack(alignment: .leading, spacing: 14) {
                    ForEach(features) { feature in
                        HStack(spacing: 14) {
                            Image(systemName: feature.icon).foregroundStyle(Theme.accent).frame(width: 24)
                            Text(feature.text)
                        }
                    }
                }

                Text("Logging, budgets, widgets, Siri, Back Tap and SMS auto-log are always free.")
                    .font(.footnote)
                    .foregroundStyle(Theme.secondaryText)

                plans

                Button(action: buy) {
                    Group {
                        if store.isPurchasing { ProgressView().tint(.black) } else { Text(ctaTitle) }
                    }
                    .font(.headline)
                    .frame(maxWidth: .infinity, minHeight: 56)
                    .foregroundStyle(.black)
                    .background(Theme.accent, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                }
                .disabled(selectedProduct == nil || store.isPurchasing || store.hasPurchasedPro)

                if let error = store.errorMessage {
                    Text(error).font(.footnote).foregroundStyle(Theme.danger)
                }

                VStack(spacing: 10) {
                    Button("Restore Purchases") { Task { await store.restore() } }
                        .foregroundStyle(Theme.secondaryText)
                    HStack(spacing: 16) {
                        Link("Terms of Use", destination: Links.terms)
                        Link("Privacy Policy", destination: Links.privacy)
                    }
                    .font(.footnote)
                    Text("Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period. Manage or cancel any time in Settings → Apple ID → Subscriptions. Lifetime is a one-time purchase.")
                        .font(.caption2)
                        .foregroundStyle(Theme.secondaryText)
                        .multilineTextAlignment(.center)
                }
                .frame(maxWidth: .infinity)
            }
            .padding(24)
        }
        .background(Theme.background.ignoresSafeArea())
        .task { if store.products.isEmpty { await store.loadProducts() } }
        .onChange(of: store.hasPurchasedPro) { _, purchased in if purchased { dismiss() } }
    }

    @ViewBuilder private var plans: some View {
        if store.products.isEmpty {
            HStack {
                Spacer()
                if store.isLoadingProducts {
                    ProgressView()
                } else {
                    Button("Couldn't load prices. Retry") { Task { await store.loadProducts() } }
                }
                Spacer()
            }
            .padding(.vertical, 30)
        } else {
            VStack(spacing: 12) {
                ForEach(store.products, id: \.id) { product in
                    PlanRow(product: product, isSelected: product.id == selectedID,
                            badge: product.id == StoreManager.lifetimeID ? "BEST VALUE" : nil) {
                        selectedID = product.id
                    }
                }
            }
        }
    }

    private var selectedProduct: Product? { store.products.first { $0.id == selectedID } }

    private var ctaTitle: String {
        if store.hasPurchasedPro { return "You're Pro" }
        if let trial = selectedProduct?.freeTrialLabel { return "Start \(trial)" }
        return "Continue"
    }

    private func buy() {
        guard let product = selectedProduct else { return }
        Task { await store.purchase(product) }
    }
}

private struct PlanRow: View {
    let product: Product
    let isSelected: Bool
    let badge: String?
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 14) {
                Image(systemName: isSelected ? "largecircle.fill.circle" : "circle")
                    .font(.title2)
                    .foregroundStyle(isSelected ? Theme.accent : Theme.secondaryText)
                VStack(alignment: .leading, spacing: 2) {
                    Text(product.displayName).font(.headline)
                    Text(product.freeTrialLabel.map { "\($0), then \(product.periodLabel)" } ?? product.periodLabel)
                        .font(.footnote)
                        .foregroundStyle(Theme.secondaryText)
                }
                Spacer()
                VStack(alignment: .trailing, spacing: 2) {
                    if let badge {
                        Text(badge).font(.caption2.weight(.bold)).foregroundStyle(Theme.accent)
                    }
                    Text(product.displayPrice).font(.title3.weight(.bold))
                }
            }
            .foregroundStyle(.white)
            .padding(18)
            .background(Theme.surface, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 18, style: .continuous)
                    .strokeBorder(isSelected ? Theme.accent : .clear, lineWidth: 2)
            )
        }
        .buttonStyle(.plain)
    }
}
