import AppIntents
import Foundation
import SwiftData

enum LogIntentError: Error, CustomLocalizedStringResourceConvertible {
    case invalidAmount
    case noAmountInMessage

    var localizedStringResource: LocalizedStringResource {
        switch self {
        case .invalidAmount: return "Enter an amount greater than zero."
        case .noAmountInMessage: return "Couldn't find an amount in that message, so nothing was logged."
        }
    }
}

/// The Back Tap / Action Button / Siri flow: asks "How much?" then "What was it for?", saves, and confirms.
/// Runs in the background, so the app never opens.
struct LogExpenseIntent: AppIntent {
    static let title: LocalizedStringResource = "Log Expense"
    static let openAppWhenRun: Bool = false

    @Parameter(title: "Amount", requestValueDialog: "How much did you spend?")
    var amount: Double

    @Parameter(title: "Category", requestValueDialog: "What was it for?")
    var category: CategoryEntity

    @Parameter(title: "Note")
    var note: String?

    static var parameterSummary: some ParameterSummary {
        Summary("Log \(\.$amount) for \(\.$category)") {
            \.$note
        }
    }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard amount > 0 else { throw LogIntentError.invalidAmount }
        let message = try ExpenseWriter.add(amount: amount, isIncome: false, categoryID: category.id,
                                            note: note ?? "", source: .shortcut)
        return .result(dialog: "\(message)")
    }
}

struct LogIncomeIntent: AppIntent {
    static let title: LocalizedStringResource = "Log Income"
    static let openAppWhenRun: Bool = false

    @Parameter(title: "Amount", requestValueDialog: "How much did you receive?")
    var amount: Double

    @Parameter(title: "Note")
    var note: String?

    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard amount > 0 else { throw LogIntentError.invalidAmount }
        let message = try ExpenseWriter.add(amount: amount, isIncome: true, categoryID: nil,
                                            note: note ?? "", source: .shortcut)
        return .result(dialog: "\(message)")
    }
}

/// For a Shortcuts "Message" automation: pass the bank SMS in, get an entry out.
struct LogFromMessageIntent: AppIntent {
    static let title: LocalizedStringResource = "Log Expense from Bank SMS"
    static let openAppWhenRun: Bool = false

    @Parameter(title: "Message")
    var message: String

    static var parameterSummary: some ParameterSummary {
        Summary("Log expense from \(\.$message)")
    }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard let parsed = SMSParser.parse(message) else { throw LogIntentError.noAmountInMessage }
        let confirmation = try ExpenseWriter.addFromSMS(parsed, rawText: message)
        return .result(dialog: "\(confirmation)")
    }
}

struct SpendingSummaryIntent: AppIntent {
    static let title: LocalizedStringResource = "Get Spending Summary"
    static let openAppWhenRun: Bool = false

    func perform() async throws -> some IntentResult & ReturnsValue<Double> & ProvidesDialog {
        let context = ModelContext(SharedStore.container)
        let summary = SpendSummary(expenses: ExpenseWriter.cycleExpenses(context), cycle: .current())
        var text = "You've spent \(Money.format(summary.spent)) this month."
        if summary.hasBudget {
            text += summary.budgetLeft >= 0
                ? " \(Money.format(summary.budgetLeft)) left, about \(Money.format(summary.perDayLeft)) a day."
                : " That's \(Money.format(-summary.budgetLeft)) over budget."
        }
        return .result(value: summary.spent, dialog: "\(text)")
    }
}

struct NotedShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(
            intent: LogExpenseIntent(),
            phrases: [
                "Log an expense in \(.applicationName)",
                "Add an expense to \(.applicationName)",
                "Note a spend in \(.applicationName)",
            ],
            shortTitle: "Log Expense",
            systemImageName: "plus.circle.fill"
        )
        AppShortcut(
            intent: SpendingSummaryIntent(),
            phrases: [
                "How much have I spent in \(.applicationName)",
                "\(.applicationName) spending summary",
            ],
            shortTitle: "Spending Summary",
            systemImageName: "chart.pie.fill"
        )
        AppShortcut(
            intent: OpenQuickLogIntent(),
            phrases: ["Open quick log in \(.applicationName)"],
            shortTitle: "Open Quick Log",
            systemImageName: "circle.circle"
        )
        AppShortcut(
            intent: LogIncomeIntent(),
            phrases: ["Log income in \(.applicationName)"],
            shortTitle: "Log Income",
            systemImageName: "arrow.down.circle.fill"
        )
    }
}
