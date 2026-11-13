import Foundation
import SwiftData

enum ExpenseSource: String, Codable, CaseIterable {
    case manual, shortcut, sms, siri

    var symbol: String? {
        switch self {
        case .manual: return nil
        case .shortcut: return "bolt.fill"
        case .sms: return "message.fill"
        case .siri: return "waveform"
        }
    }
}

// All properties have defaults so the schema stays CloudKit-compatible
// when iCloud sync is added later.
@Model
final class Expense {
    var id: UUID = UUID()
    var amount: Double = 0
    var isIncome: Bool = false
    var date: Date = Date()
    var note: String = ""
    var sourceRaw: String = ExpenseSource.manual.rawValue
    var createdAt: Date = Date()
    var category: ExpenseCategory?

    init(
        amount: Double,
        isIncome: Bool = false,
        date: Date = .now,
        note: String = "",
        source: ExpenseSource = .manual,
        category: ExpenseCategory?
    ) {
        self.id = UUID()
        self.amount = amount
        self.isIncome = isIncome
        self.date = date
        self.note = note
        self.sourceRaw = source.rawValue
        self.createdAt = .now
        self.category = category
    }

    var source: ExpenseSource { ExpenseSource(rawValue: sourceRaw) ?? .manual }
    var categoryName: String { category?.name ?? "Uncategorized" }
    var categoryEmoji: String { category?.emoji ?? "❔" }
    var categoryColorHex: String { category?.colorHex ?? "#B0B0B0" }
}

@Model
final class ExpenseCategory {
    var id: UUID = UUID()
    var name: String = ""
    var emoji: String = "💸"
    var colorHex: String = "#C6F432"
    var sortOrder: Int = 0
    /// Comma-separated words used to auto-categorise bank SMS (e.g. "swiggy, zomato").
    var keywords: String = ""

    @Relationship(deleteRule: .nullify, inverse: \Expense.category)
    var expenses: [Expense]? = []

    init(name: String, emoji: String, colorHex: String, sortOrder: Int, keywords: String = "") {
        self.id = UUID()
        self.name = name
        self.emoji = emoji
        self.colorHex = colorHex
        self.sortOrder = sortOrder
        self.keywords = keywords
    }

    var keywordList: [String] {
        keywords
            .split(separator: ",")
            .map { $0.trimmingCharacters(in: .whitespaces).lowercased() }
            .filter { !$0.isEmpty }
    }
}

struct DefaultCategory {
    let name: String
    let emoji: String
    let colorHex: String
    let keywords: String

    static let all: [DefaultCategory] = [
        .init(name: "Food", emoji: "🍔", colorHex: "#FF8A3D",
              keywords: "swiggy, zomato, restaurant, cafe, dominos, mcdonald, kfc, starbucks, pizza, eatclub"),
        .init(name: "Groceries", emoji: "🛒", colorHex: "#5CD99A",
              keywords: "blinkit, zepto, instamart, bigbasket, dmart, grocery, jiomart, supermarket"),
        .init(name: "Transport", emoji: "🚕", colorHex: "#FFC93D",
              keywords: "uber, ola, rapido, metro, irctc, fuel, petrol, indianoil, hpcl, bpcl, fastag, redbus"),
        .init(name: "Shopping", emoji: "🛍️", colorHex: "#E36BFF",
              keywords: "amazon, flipkart, myntra, ajio, nykaa, meesho, decathlon, croma"),
        .init(name: "Bills", emoji: "🧾", colorHex: "#4DA3FF",
              keywords: "airtel, jio, electricity, recharge, broadband, bescom, tata power, gas, rent"),
        .init(name: "Fun", emoji: "🎬", colorHex: "#8E7CFF",
              keywords: "netflix, spotify, bookmyshow, hotstar, prime video, youtube, pvr, inox, steam"),
        .init(name: "Health", emoji: "💊", colorHex: "#FF6B9A",
              keywords: "pharmacy, apollo, medplus, 1mg, pharmeasy, hospital, clinic, gym, cult"),
        .init(name: "Other", emoji: "💸", colorHex: "#B0B0B0", keywords: ""),
    ]
}
