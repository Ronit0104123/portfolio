import SwiftData
import SwiftUI
import WidgetKit

struct HistoryView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \Expense.date, order: .reverse) private var expenses: [Expense]
    @Query(sort: \ExpenseCategory.sortOrder) private var categories: [ExpenseCategory]
    @AppStorage(SettingsKey.currencyCode, store: AppGroup.defaults) private var currencyCode = AppSettings.defaultCurrencyCode

    @State private var search = ""
    @State private var categoryFilter: UUID?
    @State private var editing: Expense?

    private var filtered: [Expense] {
        expenses.filter { expense in
            if let categoryFilter, expense.category?.id != categoryFilter { return false }
            guard !search.isEmpty else { return true }
            let q = search.lowercased()
            return expense.note.lowercased().contains(q)
                || expense.categoryName.lowercased().contains(q)
                || String(format: "%.0f", expense.amount).contains(q)
        }
    }

    private struct DayGroup { let day: Date; let items: [Expense] }

    private var days: [DayGroup] {
        let groups = Dictionary(grouping: filtered) { Calendar.current.startOfDay(for: $0.date) }
        return groups.keys.sorted(by: >).map { DayGroup(day: $0, items: groups[$0] ?? []) }
    }

    var body: some View {
        NavigationStack {
            Group {
                if expenses.isEmpty {
                    ContentUnavailableView(
                        "Nothing noted yet",
                        systemImage: "tray",
                        description: Text("Log your first spend from the Log tab, or set up Back Tap in Settings → Quick Log.")
                    )
                } else {
                    list
                }
            }
            .background(Theme.background)
            .navigationTitle("History")
            .toolbar {
                ToolbarItem(placement: .topBarLeading) { filterMenu }
                ToolbarItem(placement: .topBarTrailing) { SettingsButton() }
            }
            .sheet(item: $editing) { EditExpenseView(expense: $0) }
        }
    }

    private var list: some View {
        List {
            Section { monthHeader }
                .listRowBackground(Color.clear)
                .listRowInsets(EdgeInsets())

            ForEach(days, id: \.day) { group in
                Section {
                    ForEach(group.items) { expense in
                        Button { editing = expense } label: { ExpenseRow(expense: expense, currencyCode: currencyCode) }
                            .listRowBackground(Theme.surface)
                    }
                    .onDelete { offsets in delete(offsets.map { group.items[$0] }) }
                } header: {
                    HStack {
                        Text(dayTitle(group.day))
                        Spacer()
                        Text(Money.format(group.items.filter { !$0.isIncome }.reduce(0) { $0 + $1.amount }, code: currencyCode))
                    }
                    .font(.footnote.weight(.semibold))
                }
            }
        }
        .scrollContentBackground(.hidden)
        .searchable(text: $search, prompt: "Search notes, categories, amounts")
    }

    private var monthHeader: some View {
        let summary = SpendSummary(expenses: expenses, cycle: .current())
        return Card {
            Text(summary.cycle.label).font(.footnote).foregroundStyle(Theme.secondaryText)
            HStack(alignment: .firstTextBaseline) {
                Text(Money.format(summary.spent, code: currencyCode))
                    .font(.system(size: 34, weight: .bold, design: .rounded))
                Text("spent").foregroundStyle(Theme.secondaryText)
                Spacer()
                if summary.received > 0 {
                    Text("+\(Money.format(summary.received, code: currencyCode))")
                        .foregroundStyle(Theme.income)
                        .font(.subheadline.weight(.semibold))
                }
            }
            if summary.hasBudget {
                BudgetBar(progress: summary.budgetProgress)
                Text(summary.budgetLeft >= 0
                     ? "\(Money.format(summary.budgetLeft, code: currencyCode)) left of \(Money.format(summary.budget, code: currencyCode))"
                     : "\(Money.format(-summary.budgetLeft, code: currencyCode)) over budget")
                    .font(.footnote)
                    .foregroundStyle(summary.budgetLeft >= 0 ? Theme.secondaryText : Theme.danger)
            }
        }
        .padding(.vertical, 4)
    }

    private var filterMenu: some View {
        Menu {
            Button { categoryFilter = nil } label: {
                if categoryFilter == nil { Label("All categories", systemImage: "checkmark") } else { Text("All categories") }
            }
            ForEach(categories) { category in
                Button { categoryFilter = category.id } label: {
                    if categoryFilter == category.id {
                        Label("\(category.emoji) \(category.name)", systemImage: "checkmark")
                    } else {
                        Text("\(category.emoji) \(category.name)")
                    }
                }
            }
        } label: {
            Image(systemName: categoryFilter == nil
                  ? "line.3.horizontal.decrease.circle"
                  : "line.3.horizontal.decrease.circle.fill")
        }
    }

    private func dayTitle(_ day: Date) -> String {
        let calendar = Calendar.current
        if calendar.isDateInToday(day) { return "Today" }
        if calendar.isDateInYesterday(day) { return "Yesterday" }
        return day.formatted(.dateTime.weekday(.abbreviated).day().month(.abbreviated))
    }

    private func delete(_ items: [Expense]) {
        for item in items { context.delete(item) }
        try? context.save()
        WidgetCenter.shared.reloadAllTimelines()
    }
}

struct ExpenseRow: View {
    let expense: Expense
    let currencyCode: String

    var body: some View {
        HStack(spacing: 12) {
            CategoryBadge(emoji: expense.categoryEmoji, colorHex: expense.categoryColorHex)
            VStack(alignment: .leading, spacing: 2) {
                Text(expense.note.isEmpty ? expense.categoryName : expense.note)
                    .font(.body.weight(.medium))
                    .foregroundStyle(.white)
                    .lineLimit(1)
                HStack(spacing: 4) {
                    if let symbol = expense.source.symbol {
                        Image(systemName: symbol).font(.caption2)
                    }
                    Text(expense.note.isEmpty
                         ? expense.date.formatted(date: .omitted, time: .shortened)
                         : "\(expense.categoryName) · \(expense.date.formatted(date: .omitted, time: .shortened))")
                }
                .font(.caption)
                .foregroundStyle(Theme.secondaryText)
            }
            Spacer()
            Text((expense.isIncome ? "+" : "") + Money.format(expense.amount, code: currencyCode))
                .font(.body.weight(.semibold).monospacedDigit())
                .foregroundStyle(expense.isIncome ? Theme.income : .white)
        }
        .padding(.vertical, 2)
    }
}
