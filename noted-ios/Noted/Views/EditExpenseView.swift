import SwiftData
import SwiftUI
import WidgetKit

struct EditExpenseView: View {
    @Bindable var expense: Expense
    @Environment(\.modelContext) private var context
    @Environment(\.dismiss) private var dismiss
    @Query(sort: \ExpenseCategory.sortOrder) private var categories: [ExpenseCategory]

    @State private var amount: Double = 0
    @State private var isIncome = false
    @State private var categoryID: UUID?
    @State private var date = Date()
    @State private var note = ""
    @State private var confirmDelete = false

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    TextField("Amount", value: $amount, format: .number)
                        .keyboardType(.decimalPad)
                        .font(.title2.weight(.semibold))
                    Picker("Type", selection: $isIncome) {
                        Text("Spent").tag(false)
                        Text("Received").tag(true)
                    }
                    .pickerStyle(.segmented)
                }
                Section {
                    Picker("Category", selection: $categoryID) {
                        Text("❔ Uncategorized").tag(UUID?.none)
                        ForEach(categories) { category in
                            Text("\(category.emoji) \(category.name)").tag(UUID?.some(category.id))
                        }
                    }
                    DatePicker("Date", selection: $date, in: ...Date())
                    TextField("Note", text: $note)
                }
                if expense.source != .manual {
                    Section {
                        Label("Added via \(expense.source.rawValue.capitalized)", systemImage: expense.source.symbol ?? "plus")
                            .foregroundStyle(Theme.secondaryText)
                    }
                }
                Section {
                    Button("Delete entry", role: .destructive) { confirmDelete = true }
                }
            }
            .navigationTitle("Edit")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) { Button("Cancel") { dismiss() } }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Save", action: save).disabled(amount <= 0)
                }
            }
            .confirmationDialog("Delete this entry?", isPresented: $confirmDelete, titleVisibility: .visible) {
                Button("Delete", role: .destructive) {
                    context.delete(expense)
                    try? context.save()
                    WidgetCenter.shared.reloadAllTimelines()
                    dismiss()
                }
            }
            .onAppear {
                amount = expense.amount
                isIncome = expense.isIncome
                categoryID = expense.category?.id
                date = expense.date
                note = expense.note
            }
        }
    }

    private func save() {
        expense.amount = amount
        expense.isIncome = isIncome
        expense.category = categories.first { $0.id == categoryID }
        expense.date = date
        expense.note = note.trimmingCharacters(in: .whitespaces)
        try? context.save()
        WidgetCenter.shared.reloadAllTimelines()
        dismiss()
    }
}
