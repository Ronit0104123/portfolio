import Foundation

/// A budget cycle, e.g. the 1st to the end of the month, or the 25th to the 24th (salary day).
struct Cycle: Equatable {
    let start: Date
    let end: Date // exclusive

    static func current(startDay: Int = AppSettings.cycleStartDay, now: Date = .now,
                        calendar: Calendar = .current) -> Cycle {
        let parts = calendar.dateComponents([.year, .month, .day], from: now)
        var start = calendar.date(from: DateComponents(year: parts.year, month: parts.month, day: startDay)) ?? now
        if (parts.day ?? 1) < startDay {
            start = calendar.date(byAdding: .month, value: -1, to: start) ?? start
        }
        let end = calendar.date(byAdding: .month, value: 1, to: start) ?? now
        return Cycle(start: start, end: end)
    }

    func shifted(by months: Int, calendar: Calendar = .current) -> Cycle {
        let start = calendar.date(byAdding: .month, value: months, to: self.start) ?? self.start
        let end = calendar.date(byAdding: .month, value: 1, to: start) ?? self.end
        return Cycle(start: start, end: end)
    }

    func contains(_ date: Date) -> Bool { date >= start && date < end }

    var totalDays: Int {
        max(1, Calendar.current.dateComponents([.day], from: start, to: end).day ?? 30)
    }

    /// Days elapsed including today (1...totalDays).
    func daysElapsed(now: Date = .now) -> Int {
        if now >= end { return totalDays }
        if now < start { return 0 }
        let days = Calendar.current.dateComponents([.day], from: start, to: now).day ?? 0
        return min(totalDays, days + 1)
    }

    var label: String {
        let lastDay = Calendar.current.date(byAdding: .day, value: -1, to: end) ?? end
        let style = Date.FormatStyle().month(.abbreviated).day()
        return "\(start.formatted(style)) – \(lastDay.formatted(style))"
    }
}

struct SpendSummary {
    let cycle: Cycle
    let spent: Double
    let received: Double
    let count: Int
    let todaySpent: Double
    let budget: Double

    init(expenses: [Expense], cycle: Cycle, budget: Double = AppSettings.monthlyBudget, now: Date = .now) {
        let inCycle = expenses.filter { cycle.contains($0.date) }
        self.cycle = cycle
        self.spent = inCycle.filter { !$0.isIncome }.reduce(0) { $0 + $1.amount }
        self.received = inCycle.filter { $0.isIncome }.reduce(0) { $0 + $1.amount }
        self.count = inCycle.count
        self.todaySpent = expenses
            .filter { !$0.isIncome && Calendar.current.isDate($0.date, inSameDayAs: now) }
            .reduce(0) { $0 + $1.amount }
        self.budget = budget
        self.now = now
    }

    private let now: Date

    var hasBudget: Bool { budget > 0 }
    var budgetLeft: Double { budget - spent }
    var budgetProgress: Double { hasBudget ? min(1.5, spent / budget) : 0 }
    var daysLeft: Int { max(1, cycle.totalDays - cycle.daysElapsed(now: now) + 1) }
    var perDayLeft: Double { max(0, budgetLeft) / Double(daysLeft) }
    var dailyAverage: Double { spent / Double(max(1, cycle.daysElapsed(now: now))) }
    var projected: Double { dailyAverage * Double(cycle.totalDays) }
}

enum Streak {
    /// Consecutive days with at least one entry, counting back from today (or yesterday).
    static func days(from expenses: [Expense], now: Date = .now) -> Int {
        let calendar = Calendar.current
        let days = Set(expenses.map { calendar.startOfDay(for: $0.date) })
        var cursor = calendar.startOfDay(for: now)
        if !days.contains(cursor) {
            guard let yesterday = calendar.date(byAdding: .day, value: -1, to: cursor),
                  days.contains(yesterday) else { return 0 }
            cursor = yesterday
        }
        var count = 0
        while days.contains(cursor) {
            count += 1
            guard let previous = calendar.date(byAdding: .day, value: -1, to: cursor) else { break }
            cursor = previous
        }
        return count
    }
}
