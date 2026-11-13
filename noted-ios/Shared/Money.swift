import Foundation

enum Money {
    static func format(_ amount: Double, code: String = AppSettings.currencyCode) -> String {
        let hasFraction = abs(amount.rounded() - amount) > 0.001
        return amount.formatted(
            .currency(code: code).precision(.fractionLength(hasFraction ? 2 : 0))
        )
    }

    static func symbol(for code: String = AppSettings.currencyCode) -> String {
        let formatter = NumberFormatter()
        formatter.numberStyle = .currency
        formatter.currencyCode = code
        return formatter.currencySymbol ?? code
    }

    static func currencyName(_ code: String) -> String {
        Locale.current.localizedString(forCurrencyCode: code) ?? code
    }
}
