import SwiftData
import SwiftUI

struct CategoriesView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \ExpenseCategory.sortOrder) private var categories: [ExpenseCategory]
    @State private var editing: ExpenseCategory?
    @State private var creating = false

    var body: some View {
        List {
            Section {
                ForEach(categories) { category in
                    Button { editing = category } label: {
                        HStack(spacing: 12) {
                            CategoryBadge(emoji: category.emoji, colorHex: category.colorHex, size: 34)
                            Text(category.name).foregroundStyle(.white)
                            Spacer()
                            if !category.keywordList.isEmpty {
                                Image(systemName: "message.badge").foregroundStyle(Theme.secondaryText).font(.caption)
                            }
                        }
                    }
                }
                .onMove(perform: move)
                .onDelete(perform: delete)
            } footer: {
                Text("Tap to edit, drag to reorder. Deleting a category keeps its entries as Uncategorized.")
            }
        }
        .navigationTitle("Categories")
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) { EditButton() }
            ToolbarItem(placement: .bottomBar) {
                Button { creating = true } label: { Label("New category", systemImage: "plus.circle.fill") }
            }
        }
        .sheet(item: $editing) { CategoryEditorView(category: $0) }
        .sheet(isPresented: $creating) { CategoryEditorView(category: nil) }
    }

    private func move(from source: IndexSet, to destination: Int) {
        var ordered = categories
        ordered.move(fromOffsets: source, toOffset: destination)
        for (index, category) in ordered.enumerated() { category.sortOrder = index }
        try? context.save()
    }

    private func delete(_ offsets: IndexSet) {
        for index in offsets { context.delete(categories[index]) }
        try? context.save()
    }
}

struct CategoryEditorView: View {
    let category: ExpenseCategory?
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \ExpenseCategory.sortOrder) private var categories: [ExpenseCategory]

    @State private var name = ""
    @State private var emoji = "💸"
    @State private var colorHex = Theme.categoryPalette[0]
    @State private var keywords = ""

    private let emojis = ["🍔", "☕️", "🛒", "🚕", "⛽️", "🛍️", "🧾", "🏠", "🎬", "🎮", "💊", "🏋️", "✈️", "🎁",
                          "📚", "🐶", "👶", "💇", "🍺", "📱", "💡", "🎓", "💼", "💸"]

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    HStack(spacing: 14) {
                        CategoryBadge(emoji: emoji, colorHex: colorHex, size: 48)
                        TextField("Name", text: $name).font(.title3.weight(.semibold))
                    }
                }
                Section("Icon") {
                    LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: 8), spacing: 10) {
                        ForEach(emojis, id: \.self) { item in
                            Text(item)
                                .font(.title2)
                                .frame(width: 36, height: 36)
                                .background(item == emoji ? Theme.surfaceHigh : .clear, in: Circle())
                                .onTapGesture { emoji = item }
                        }
                    }
                    TextField("Or type any emoji", text: $emoji)
                        .onChange(of: emoji) { _, value in
                            if value.count > 1, let last = value.last { emoji = String(last) }
                        }
                }
                Section("Colour") {
                    HStack {
                        ForEach(Theme.categoryPalette, id: \.self) { hex in
                            Circle()
                                .fill(Color(hex: hex))
                                .frame(width: 26, height: 26)
                                .overlay(Circle().strokeBorder(.white, lineWidth: hex == colorHex ? 2 : 0))
                                .onTapGesture { colorHex = hex }
                                .frame(maxWidth: .infinity)
                        }
                    }
                }
                Section {
                    TextField("e.g. swiggy, zomato", text: $keywords, axis: .vertical)
                        .textInputAutocapitalization(.never)
                } header: {
                    Text("SMS auto-match words")
                } footer: {
                    Text("Bank SMS that mention any of these words are filed under this category automatically.")
                }
            }
            .navigationTitle(category == nil ? "New category" : "Edit category")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save", action: save)
                        .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty || emoji.isEmpty)
                }
            }
            .onAppear {
                guard let category else { return }
                name = category.name
                emoji = category.emoji
                colorHex = category.colorHex
                keywords = category.keywords
            }
        }
    }

    private func save() {
        let trimmed = name.trimmingCharacters(in: .whitespaces)
        if let category {
            category.name = trimmed
            category.emoji = emoji
            category.colorHex = colorHex
            category.keywords = keywords
        } else {
            let next = (categories.map(\.sortOrder).max() ?? -1) + 1
            context.insert(ExpenseCategory(name: trimmed, emoji: emoji, colorHex: colorHex,
                                           sortOrder: next, keywords: keywords))
        }
        try? context.save()
        dismiss()
    }
}
