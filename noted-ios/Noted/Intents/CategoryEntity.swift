import AppIntents
import Foundation
import SwiftData

struct CategoryEntity: AppEntity {
    static let typeDisplayRepresentation = TypeDisplayRepresentation(name: "Category")
    static let defaultQuery = CategoryQuery()

    let id: UUID
    let name: String
    let emoji: String

    var displayRepresentation: DisplayRepresentation {
        DisplayRepresentation(title: "\(emoji) \(name)")
    }

    init(_ category: ExpenseCategory) {
        id = category.id
        name = category.name
        emoji = category.emoji
    }
}

struct CategoryQuery: EntityQuery {
    func entities(for identifiers: [CategoryEntity.ID]) async throws -> [CategoryEntity] {
        try await suggestedEntities().filter { identifiers.contains($0.id) }
    }

    func suggestedEntities() async throws -> [CategoryEntity] {
        let context = ModelContext(SharedStore.container)
        CategoryRepository.seedIfNeeded(context)
        return CategoryRepository.fetchAll(context).map(CategoryEntity.init)
    }
}
