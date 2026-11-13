import Foundation
import SwiftData

enum AppGroup {
    /// Must match the App Group in both targets' entitlements (see project.yml).
    static let id = "group.com.ronitjain.noted"
    static var defaults: UserDefaults { UserDefaults(suiteName: id) ?? .standard }
}

enum SharedStore {
    /// One SwiftData store in the App Group container, shared by the app,
    /// its App Intents (Back Tap / Siri / SMS) and the widgets.
    static let container: ModelContainer = {
        let schema = Schema([Expense.self, ExpenseCategory.self])
        let hasGroup = FileManager.default
            .containerURL(forSecurityApplicationGroupIdentifier: AppGroup.id) != nil
        let config = hasGroup
            ? ModelConfiguration(schema: schema, groupContainer: .identifier(AppGroup.id), cloudKitDatabase: .none)
            : ModelConfiguration(schema: schema, cloudKitDatabase: .none)
        do {
            return try ModelContainer(for: schema, configurations: [config])
        } catch {
            fatalError("Could not open the Noted database: \(error)")
        }
    }()
}

enum CategoryRepository {
    private static let seededKey = "didSeedCategories"

    static func seedIfNeeded(_ context: ModelContext) {
        let defaults = AppGroup.defaults
        guard !defaults.bool(forKey: seededKey) else { return }
        let count = (try? context.fetchCount(FetchDescriptor<ExpenseCategory>())) ?? 0
        if count == 0 {
            for (index, item) in DefaultCategory.all.enumerated() {
                context.insert(ExpenseCategory(
                    name: item.name, emoji: item.emoji, colorHex: item.colorHex,
                    sortOrder: index, keywords: item.keywords
                ))
            }
            try? context.save()
        }
        defaults.set(true, forKey: seededKey)
    }

    static func fetchAll(_ context: ModelContext) -> [ExpenseCategory] {
        let descriptor = FetchDescriptor<ExpenseCategory>(sortBy: [SortDescriptor(\.sortOrder)])
        return (try? context.fetch(descriptor)) ?? []
    }
}
