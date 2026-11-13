import Foundation
import Observation
import StoreKit

/// StoreKit 2. Create these product IDs in App Store Connect:
///   lifetime: non-consumable, yearly + monthly: auto-renewable subscriptions in one group.
@MainActor
@Observable
final class StoreManager {
    static let lifetimeID = "com.ronitjain.noted.pro.lifetime"
    static let yearlyID = "com.ronitjain.noted.pro.yearly"
    static let monthlyID = "com.ronitjain.noted.pro.monthly"
    static let productIDs = [lifetimeID, yearlyID, monthlyID]

    var products: [Product] = []
    var purchasedIDs: Set<String> = []
    var isLoadingProducts = false
    var isPurchasing = false
    var errorMessage: String?

    @ObservationIgnored private var updatesTask: Task<Void, Never>?
    @ObservationIgnored private var started = false

    init() {
        purchasedIDs = ProAccess.hasPurchased ? ["cached"] : []
        updatesTask = Task { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                }
                await self?.refreshEntitlements()
            }
        }
    }

    var hasPurchasedPro: Bool { !purchasedIDs.isEmpty }
    var isPro: Bool { hasPurchasedPro || ProAccess.trialActive }

    func start() async {
        guard !started else { return }
        started = true
        await refreshEntitlements()
        await loadProducts()
    }

    func loadProducts() async {
        isLoadingProducts = true
        defer { isLoadingProducts = false }
        do {
            let loaded = try await Product.products(for: Self.productIDs)
            products = loaded.sorted { Self.productIDs.firstIndex(of: $0.id) ?? 0 < Self.productIDs.firstIndex(of: $1.id) ?? 0 }
            errorMessage = nil
        } catch {
            errorMessage = "Couldn't load prices. Check your connection and try again."
        }
    }

    func refreshEntitlements() async {
        var ids = Set<String>()
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result, transaction.revocationDate == nil {
                ids.insert(transaction.productID)
            }
        }
        purchasedIDs = ids
        AppGroup.defaults.set(!ids.isEmpty, forKey: SettingsKey.isProPurchased)
    }

    @discardableResult
    func purchase(_ product: Product) async -> Bool {
        isPurchasing = true
        defer { isPurchasing = false }
        do {
            switch try await product.purchase() {
            case .success(let verification):
                guard case .verified(let transaction) = verification else {
                    errorMessage = "The purchase couldn't be verified."
                    return false
                }
                await transaction.finish()
                await refreshEntitlements()
                return true
            case .userCancelled, .pending:
                return false
            @unknown default:
                return false
            }
        } catch {
            errorMessage = error.localizedDescription
            return false
        }
    }

    func restore() async {
        do {
            try await AppStore.sync()
        } catch {
            errorMessage = "Restore failed: \(error.localizedDescription)"
        }
        await refreshEntitlements()
        if !hasPurchasedPro && errorMessage == nil {
            errorMessage = "No previous purchases found for this Apple ID."
        }
    }
}

extension Product {
    var periodLabel: String {
        guard let period = subscription?.subscriptionPeriod else { return "one-time" }
        switch period.unit {
        case .year: return period.value == 1 ? "per year" : "every \(period.value) years"
        case .month: return period.value == 1 ? "per month" : "every \(period.value) months"
        case .week: return period.value == 1 ? "per week" : "every \(period.value) weeks"
        case .day: return "every \(period.value) days"
        @unknown default: return ""
        }
    }

    var freeTrialLabel: String? {
        guard let offer = subscription?.introductoryOffer, offer.paymentMode == .freeTrial else { return nil }
        let unit: String
        switch offer.period.unit {
        case .day: unit = "day"
        case .week: unit = "week"
        case .month: unit = "month"
        case .year: unit = "year"
        @unknown default: unit = "period"
        }
        return "\(offer.period.value)-\(unit) free trial"
    }
}
