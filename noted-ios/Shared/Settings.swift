import Foundation

enum SettingsKey {
    static let currencyCode = "currencyCode"
    static let monthlyBudget = "monthlyBudget"
    static let cycleStartDay = "cycleStartDay"
    static let hasOnboarded = "hasOnboarded"
    static let firstLaunchDate = "firstLaunchDate"
    static let isProPurchased = "isProPurchased"
    static let pendingOpenLog = "pendingOpenLog"
    static let externalChange = "externalChange"
    static let remindersOn = "remindersOn"
    static let reminderTime = "reminderTime"
}

enum AppSettings {
    static var defaults: UserDefaults { AppGroup.defaults }

    static var defaultCurrencyCode: String { Locale.current.currency?.identifier ?? "INR" }

    static var currencyCode: String {
        defaults.string(forKey: SettingsKey.currencyCode) ?? defaultCurrencyCode
    }

    static var monthlyBudget: Double { defaults.double(forKey: SettingsKey.monthlyBudget) }

    static var cycleStartDay: Int {
        let value = defaults.integer(forKey: SettingsKey.cycleStartDay)
        return (1...28).contains(value) ? value : 1
    }

    static func registerFirstLaunch() {
        if defaults.object(forKey: SettingsKey.firstLaunchDate) == nil {
            defaults.set(Date(), forKey: SettingsKey.firstLaunchDate)
        }
    }
}

/// Pro = purchased, or still inside the free Pro trial that starts on first launch.
enum ProAccess {
    static let trialDays = 7

    static var trialDaysLeft: Int {
        guard let first = AppSettings.defaults.object(forKey: SettingsKey.firstLaunchDate) as? Date else {
            return trialDays
        }
        let used = Calendar.current.dateComponents([.day], from: first, to: .now).day ?? 0
        return max(0, trialDays - used)
    }

    static var trialActive: Bool { trialDaysLeft > 0 }
    static var hasPurchased: Bool { AppSettings.defaults.bool(forKey: SettingsKey.isProPurchased) }
    static var isPro: Bool { hasPurchased || trialActive }
}
