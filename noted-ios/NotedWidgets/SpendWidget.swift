import SwiftData
import SwiftUI
import WidgetKit

struct SpendEntry: TimelineEntry {
    let date: Date
    let spent: Double
    let todaySpent: Double
    let budget: Double
    let perDayLeft: Double
    let currencyCode: String

    var hasBudget: Bool { budget > 0 }
    var left: Double { budget - spent }
    var progress: Double { hasBudget ? min(1, spent / budget) : 0 }

    static let sample = SpendEntry(date: .now, spent: 12_450, todaySpent: 320, budget: 20_000,
                                   perDayLeft: 540, currencyCode: AppSettings.currencyCode)
}

struct SpendProvider: TimelineProvider {
    func placeholder(in context: Context) -> SpendEntry { .sample }

    func getSnapshot(in context: Context, completion: @escaping (SpendEntry) -> Void) {
        completion(context.isPreview ? .sample : load())
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<SpendEntry>) -> Void) {
        let calendar = Calendar.current
        let midnight = calendar.startOfDay(for: calendar.date(byAdding: .day, value: 1, to: .now) ?? .now)
        let nextHour = calendar.date(byAdding: .hour, value: 1, to: .now) ?? midnight
        completion(Timeline(entries: [load()], policy: .after(min(midnight, nextHour))))
    }

    private func load() -> SpendEntry {
        let context = ModelContext(SharedStore.container)
        let summary = SpendSummary(expenses: ExpenseWriter.cycleExpenses(context), cycle: .current())
        return SpendEntry(date: .now, spent: summary.spent, todaySpent: summary.todaySpent,
                          budget: summary.budget, perDayLeft: summary.perDayLeft,
                          currencyCode: AppSettings.currencyCode)
    }
}

struct SpendWidget: Widget {
    let kind = "NotedSpendWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: SpendProvider()) { entry in
            SpendWidgetView(entry: entry)
                .containerBackground(for: .widget) { Color.black }
        }
        .configurationDisplayName("This month")
        .description("What you've spent and what's left. Tap to log.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular, .accessoryRectangular, .accessoryInline])
    }
}

struct SpendWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: SpendEntry

    private func money(_ value: Double) -> String { Money.format(value, code: entry.currencyCode) }
    private let logURL = URL(string: "noted://log")!

    var body: some View {
        switch family {
        case .accessoryCircular: circular
        case .accessoryRectangular: rectangular
        case .accessoryInline: Text(entry.hasBudget ? "\(money(entry.left)) left" : "\(money(entry.spent)) spent")
        case .systemMedium: medium
        default: small
        }
    }

    private var small: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("THIS MONTH").font(.caption2.weight(.bold)).foregroundStyle(Theme.secondaryText)
            Text(money(entry.spent))
                .font(.system(size: 26, weight: .bold, design: .rounded))
                .minimumScaleFactor(0.5)
                .lineLimit(1)
            if entry.hasBudget {
                BudgetLine(progress: entry.progress, over: entry.left < 0)
                Text(entry.left >= 0 ? "\(money(entry.left)) left" : "\(money(-entry.left)) over")
                    .font(.caption)
                    .foregroundStyle(entry.left >= 0 ? Theme.secondaryText : Theme.danger)
            }
            Spacer(minLength: 0)
            HStack {
                Text("Today \(money(entry.todaySpent))").font(.caption2).foregroundStyle(Theme.secondaryText)
                Spacer()
                Image(systemName: "plus.circle.fill").foregroundStyle(Theme.accent)
            }
        }
        .foregroundStyle(.white)
        .widgetURL(logURL)
    }

    private var medium: some View {
        HStack(spacing: 16) {
            small
            VStack(alignment: .leading, spacing: 8) {
                if entry.hasBudget {
                    Text("Per day left").font(.caption).foregroundStyle(Theme.secondaryText)
                    Text(money(entry.perDayLeft)).font(.title3.bold())
                }
                Spacer(minLength: 0)
                Link(destination: logURL) {
                    Label("Log", systemImage: "plus")
                        .font(.headline)
                        .foregroundStyle(.black)
                        .frame(maxWidth: .infinity, minHeight: 44)
                        .background(Theme.accent, in: RoundedRectangle(cornerRadius: 14))
                }
            }
            .foregroundStyle(.white)
        }
    }

    private var circular: some View {
        Gauge(value: entry.hasBudget ? entry.progress : 0) {
            Image(systemName: "creditcard.fill")
        } currentValueLabel: {
            Text(entry.hasBudget ? "\(Int(entry.progress * 100))%" : "—")
        }
        .gaugeStyle(.accessoryCircularCapacity)
        .widgetURL(logURL)
    }

    private var rectangular: some View {
        VStack(alignment: .leading) {
            Text("Noted").font(.caption.bold())
            Text("\(money(entry.spent)) spent")
            if entry.hasBudget {
                Text(entry.left >= 0 ? "\(money(entry.left)) left" : "\(money(-entry.left)) over")
            }
        }
        .widgetURL(logURL)
    }
}

private struct BudgetLine: View {
    let progress: Double
    let over: Bool

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Theme.surfaceHigh)
                Capsule().fill(over ? Theme.danger : Theme.accent).frame(width: geo.size.width * progress)
            }
        }
        .frame(height: 6)
    }
}
