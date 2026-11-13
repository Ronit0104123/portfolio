import Charts
import SwiftData
import SwiftUI

struct InsightsView: View {
    @Environment(StoreManager.self) private var store
    @Environment(Router.self) private var router
    @Query(sort: \Expense.date, order: .reverse) private var expenses: [Expense]
    @AppStorage(SettingsKey.currencyCode, store: AppGroup.defaults) private var currencyCode = AppSettings.defaultCurrencyCode
    @AppStorage(SettingsKey.monthlyBudget, store: AppGroup.defaults) private var monthlyBudget = 0.0
    @AppStorage(SettingsKey.cycleStartDay, store: AppGroup.defaults) private var cycleStartDay = 1

    @State private var offset = 0

    private var cycle: Cycle { Cycle.current(startDay: max(1, cycleStartDay)).shifted(by: offset) }
    private var summary: SpendSummary { SpendSummary(expenses: expenses, cycle: cycle, budget: monthlyBudget) }
    private var previous: SpendSummary {
        SpendSummary(expenses: expenses, cycle: cycle.shifted(by: -1), budget: monthlyBudget)
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 14) {
                    cycleSwitcher
                    overviewCard
                    ProLocked(isLocked: !store.isPro, message: "See where your money goes: projections, daily trends and category breakdowns.") {
                        VStack(spacing: 14) {
                            projectionCard
                            dailyChartCard
                            categoryCard
                        }
                    }
                }
                .padding(16)
            }
            .background(Theme.background)
            .navigationTitle("Insights")
            .toolbar { ToolbarItem(placement: .topBarTrailing) { SettingsButton() } }
        }
    }

    private var cycleSwitcher: some View {
        HStack {
            Button {
                if store.isPro { offset -= 1 } else { router.showPaywall = true }
            } label: { Image(systemName: "chevron.left") }
            Spacer()
            Text(offset == 0 ? "This month · \(cycle.label)" : cycle.label)
                .font(.subheadline.weight(.semibold))
            Spacer()
            Button { offset += 1 } label: { Image(systemName: "chevron.right") }
                .disabled(offset >= 0)
        }
        .padding(.horizontal, 4)
        .onChange(of: store.isPro) { _, isPro in if !isPro { offset = 0 } }
    }

    private var overviewCard: some View {
        Card {
            HStack(alignment: .firstTextBaseline) {
                Text(Money.format(summary.spent, code: currencyCode))
                    .font(.system(size: 38, weight: .bold, design: .rounded))
                Text("spent").foregroundStyle(Theme.secondaryText)
            }
            if summary.hasBudget {
                BudgetBar(progress: summary.budgetProgress)
                HStack {
                    Text(summary.budgetLeft >= 0
                         ? "\(Money.format(summary.budgetLeft, code: currencyCode)) left"
                         : "\(Money.format(-summary.budgetLeft, code: currencyCode)) over")
                        .foregroundStyle(summary.budgetLeft >= 0 ? .white : Theme.danger)
                    Spacer()
                    if offset == 0 {
                        Text("\(Money.format(summary.perDayLeft, code: currencyCode))/day for \(summary.daysLeft) days")
                            .foregroundStyle(Theme.secondaryText)
                    }
                }
                .font(.footnote)
            } else {
                Button("Set a monthly budget") { router.showSettings = true }
                    .font(.footnote.weight(.semibold))
            }
            Divider().overlay(Theme.stroke)
            HStack {
                stat("Daily avg", Money.format(summary.dailyAverage, code: currencyCode))
                stat("Entries", "\(summary.count)")
                stat("Received", Money.format(summary.received, code: currencyCode))
            }
        }
    }

    private var projectionCard: some View {
        Card {
            Text(offset == 0 ? "Month-end projection" : "vs previous month")
                .font(.footnote).foregroundStyle(Theme.secondaryText)
            if offset == 0 {
                Text(Money.format(summary.projected, code: currencyCode))
                    .font(.system(size: 28, weight: .bold, design: .rounded))
                if summary.hasBudget {
                    let diff = summary.projected - summary.budget
                    Text(diff > 0
                         ? "On pace to overshoot by \(Money.format(diff, code: currencyCode)). Keep it under \(Money.format(summary.perDayLeft, code: currencyCode))/day."
                         : "On pace to save \(Money.format(-diff, code: currencyCode)). Nice.")
                        .font(.subheadline)
                        .foregroundStyle(diff > 0 ? Theme.danger : Theme.income)
                }
            }
            if previous.spent > 0 {
                let change = (summary.spent - previous.spent) / previous.spent * 100
                Text(verbatim: "\(change >= 0 ? "▲" : "▼") \(String(format: "%.0f", abs(change)))% vs \(previous.cycle.label) (\(Money.format(previous.spent, code: currencyCode)))")
                    .font(.footnote)
                    .foregroundStyle(change > 0 ? Theme.danger : Theme.income)
            }
        }
    }

    private struct DayTotal { let day: Date; let amount: Double }

    private var dailyTotals: [DayTotal] {
        let calendar = Calendar.current
        let spends = expenses.filter { !$0.isIncome && cycle.contains($0.date) }
        let grouped = Dictionary(grouping: spends) { calendar.startOfDay(for: $0.date) }
        return (0..<cycle.totalDays).compactMap { index in
            guard let day = calendar.date(byAdding: .day, value: index, to: calendar.startOfDay(for: cycle.start)) else { return nil }
            return DayTotal(day: day, amount: grouped[day]?.reduce(0) { $0 + $1.amount } ?? 0)
        }
    }

    private var dailyChartCard: some View {
        Card {
            Text("Daily spending").font(.footnote).foregroundStyle(Theme.secondaryText)
            Chart {
                ForEach(dailyTotals, id: \.day) { item in
                    BarMark(x: .value("Day", item.day, unit: .day), y: .value("Spent", item.amount))
                        .foregroundStyle(Theme.accent.gradient)
                        .cornerRadius(3)
                }
                if summary.hasBudget {
                    RuleMark(y: .value("Daily budget", summary.budget / Double(cycle.totalDays)))
                        .foregroundStyle(Theme.secondaryText)
                        .lineStyle(StrokeStyle(lineWidth: 1, dash: [4, 4]))
                }
            }
            .chartXAxis {
                AxisMarks(values: .stride(by: .day, count: 7)) { _ in
                    AxisValueLabel(format: .dateTime.day())
                }
            }
            .frame(height: 170)
        }
    }

    private struct CategoryTotal: Identifiable {
        let id: String
        let name: String
        let emoji: String
        let colorHex: String
        let amount: Double
    }

    private var categoryTotals: [CategoryTotal] {
        let spends = expenses.filter { !$0.isIncome && cycle.contains($0.date) }
        let grouped = Dictionary(grouping: spends) { $0.category?.id.uuidString ?? "none" }
        return grouped.map { key, items in
            let first = items[0]
            return CategoryTotal(id: key, name: first.categoryName, emoji: first.categoryEmoji,
                                 colorHex: first.categoryColorHex, amount: items.reduce(0) { $0 + $1.amount })
        }
        .sorted { $0.amount > $1.amount }
    }

    private var categoryCard: some View {
        let totals = categoryTotals
        let sum = max(1, totals.reduce(0) { $0 + $1.amount })
        return Card {
            Text("By category").font(.footnote).foregroundStyle(Theme.secondaryText)
            if totals.isEmpty {
                Text("No spending yet this month.").foregroundStyle(Theme.secondaryText)
            } else {
                Chart(totals) { item in
                    SectorMark(angle: .value("Amount", item.amount), innerRadius: .ratio(0.62), angularInset: 2)
                        .foregroundStyle(Color(hex: item.colorHex))
                        .cornerRadius(4)
                }
                .chartLegend(.hidden)
                .frame(height: 180)

                ForEach(totals) { item in
                    HStack {
                        CategoryBadge(emoji: item.emoji, colorHex: item.colorHex, size: 32)
                        Text(item.name)
                        Spacer()
                        Text(verbatim: String(format: "%.0f%%", item.amount / sum * 100)).foregroundStyle(Theme.secondaryText)
                        Text(Money.format(item.amount, code: currencyCode))
                            .fontWeight(.semibold)
                            .frame(minWidth: 80, alignment: .trailing)
                    }
                    .font(.subheadline)
                }
            }
        }
    }

    private func stat(_ title: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.caption).foregroundStyle(Theme.secondaryText)
            Text(value).font(.subheadline.weight(.semibold)).lineLimit(1).minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
    }
}
