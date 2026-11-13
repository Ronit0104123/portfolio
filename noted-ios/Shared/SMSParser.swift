import Foundation

struct ParsedTransaction: Equatable {
    var amount: Double
    var isIncome: Bool
    var merchant: String?
}

/// Pulls amount, direction and merchant out of Indian bank / UPI SMS, e.g.
/// "Rs.250.00 debited from A/c XX1234 on 12-11-26 to VPA swiggy@icici (UPI Ref 1234)."
/// Runs fully on device; Noted only sees messages the user's Shortcuts automation passes in.
enum SMSParser {
    private static let amountPattern =
        #"(?:rs\.?|inr|₹)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)"#
    private static let merchantPatterns = [
        #"\bvpa\s+([A-Za-z0-9._-]+@[A-Za-z0-9.-]+)"#,
        #"\b(?:to|at|towards)\s+([A-Za-z0-9][A-Za-z0-9 &._@'-]{1,40}?)(?=\s+(?:on|ref|upi|via|using|for|avl|a/c|txn|from)\b|[.,;(]|$)"#,
        #"\binfo[:\-]\s*([A-Za-z0-9][A-Za-z0-9 &._@'/-]{1,40}?)(?=[.,;(]|$)"#,
    ]
    private static let creditWords = ["credited", "received", "refund", "deposited", "cashback"]
    private static let debitWords = ["debited", "spent", "paid", "sent", "withdrawn", "purchase", "debit", "charged"]

    static func parse(_ text: String) -> ParsedTransaction? {
        guard let rawAmount = firstMatch(amountPattern, in: text),
              let amount = Double(rawAmount.replacingOccurrences(of: ",", with: "")),
              amount > 0 else { return nil }

        let lower = text.lowercased()
        let creditAt = earliestIndex(of: creditWords, in: lower)
        let debitAt = earliestIndex(of: debitWords, in: lower)
        let isIncome: Bool
        switch (creditAt, debitAt) {
        case let (credit?, debit?): isIncome = credit < debit
        case (_?, nil): isIncome = true
        default: isIncome = false
        }

        return ParsedTransaction(amount: amount, isIncome: isIncome, merchant: merchant(in: text))
    }

    static func merchant(in text: String) -> String? {
        for pattern in merchantPatterns {
            guard var found = firstMatch(pattern, in: text) else { continue }
            if let at = found.firstIndex(of: "@") { found = String(found[..<at]) }
            found = found.trimmingCharacters(in: .whitespacesAndNewlines.union(.punctuationCharacters))
            let lower = found.lowercased()
            if found.count < 2 || lower.hasPrefix("your") || lower.hasPrefix("a/c") || lower.hasPrefix("ac ") {
                continue
            }
            return found.capitalized
        }
        return nil
    }

    /// Picks the category whose keywords appear in the message; falls back to "Other" or the last category.
    static func guessCategory(for text: String, in categories: [ExpenseCategory]) -> ExpenseCategory? {
        let lower = text.lowercased()
        if let match = categories.first(where: { cat in cat.keywordList.contains { lower.contains($0) } }) {
            return match
        }
        return categories.first { $0.name.lowercased() == "other" } ?? categories.last
    }

    // MARK: - Helpers

    private static func firstMatch(_ pattern: String, in text: String) -> String? {
        guard let regex = try? NSRegularExpression(pattern: pattern, options: [.caseInsensitive]) else { return nil }
        let range = NSRange(text.startIndex..., in: text)
        guard let match = regex.firstMatch(in: text, options: [], range: range),
              match.numberOfRanges > 1,
              let captured = Range(match.range(at: 1), in: text) else { return nil }
        return String(text[captured])
    }

    private static func earliestIndex(of words: [String], in text: String) -> String.Index? {
        words.compactMap { text.range(of: $0)?.lowerBound }.min()
    }
}
