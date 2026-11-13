import Foundation

enum CSVExporter {
    static func makeFile(expenses: [Expense], currencyCode: String) throws -> URL {
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.dateFormat = "yyyy-MM-dd HH:mm"

        var lines = ["Date,Type,Category,Amount,Currency,Note,Source"]
        for expense in expenses.sorted(by: { $0.date < $1.date }) {
            lines.append([
                formatter.string(from: expense.date),
                expense.isIncome ? "Income" : "Expense",
                escape(expense.categoryName),
                String(format: "%.2f", expense.amount),
                currencyCode,
                escape(expense.note),
                expense.sourceRaw,
            ].joined(separator: ","))
        }

        let stamp = Date.now.formatted(.iso8601.year().month().day())
        let url = FileManager.default.temporaryDirectory.appendingPathComponent("Noted-\(stamp).csv")
        try lines.joined(separator: "\n").write(to: url, atomically: true, encoding: .utf8)
        return url
    }

    private static func escape(_ value: String) -> String {
        "\"" + value.replacingOccurrences(of: "\"", with: "\"\"") + "\""
    }
}
