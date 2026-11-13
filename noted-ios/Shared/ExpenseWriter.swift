import Foundation
import SwiftData
import WidgetKit

/// Writes entries coming from outside the main UI (Back Tap, Siri, SMS automations).
enum ExpenseWriter {
    @discardableResult
    static func add(amount: Double, isIncome: Bool, categoryID: UUID?, note: String,
                    date: Date = .now, source: ExpenseSource) throws -> String {
        let context = ModelContext(SharedStore.container)
        CategoryRepository.seedIfNeeded(context)
        let categories = CategoryRepository.fetchAll(context)
        let category = categories.first { $0.id == categoryID }
        return try insert(Expense(amount: amount, isIncome: isIncome, date: date, note: note,
                                  source: source, category: category), in: context)
    }

    @discardableResult
    static func addFromSMS(_ parsed: ParsedTransaction, rawText: String) throws -> String {
        let context = ModelContext(SharedStore.container)
        CategoryRepository.seedIfNeeded(context)
        let category = SMSParser.guessCategory(for: rawText, in: CategoryRepository.fetchAll(context))
        let expense = Expense(amount: parsed.amount, isIncome: parsed.isIncome, note: parsed.merchant ?? "",
                              source: .sms, category: category)
        return try insert(expense, in: context)
    }

    private static func insert(_ expense: Expense, in context: ModelContext) throws -> String {
        context.insert(expense)
        try context.save()
        AppGroup.defaults.set(true, forKey: SettingsKey.externalChange)
        WidgetCenter.shared.reloadAllTimelines()
        return confirmation(for: expense, context: context)
    }

    static func confirmation(for expense: Expense, context: ModelContext) -> String {
        let amount = Money.format(expense.amount)
        let head = expense.isIncome
            ? "Noted \(amount) received."
            : "Noted \(amount) on \(expense.categoryEmoji) \(expense.categoryName)."
        let summary = SpendSummary(expenses: cycleExpenses(context), cycle: .current())
        if summary.hasBudget {
            return summary.budgetLeft >= 0
                ? "\(head) \(Money.format(summary.budgetLeft)) left this month."
                : "\(head) You're \(Money.format(-summary.budgetLeft)) over budget."
        }
        return "\(head) \(Money.format(summary.spent)) spent this month."
    }

    static func cycleExpenses(_ context: ModelContext, cycle: Cycle = .current()) -> [Expense] {
        let start = cycle.start
        let end = cycle.end
        let descriptor = FetchDescriptor<Expense>(predicate: #Predicate<Expense> { $0.date >= start && $0.date < end })
        return (try? context.fetch(descriptor)) ?? []
    }
}
