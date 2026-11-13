import SwiftData
import SwiftUI
import WidgetKit

struct LogView: View {
    @Environment(\.modelContext) private var context
    @Query(sort: \ExpenseCategory.sortOrder) private var categories: [ExpenseCategory]
    @Query(sort: \Expense.date, order: .reverse) private var expenses: [Expense]
    @AppStorage(SettingsKey.currencyCode, store: AppGroup.defaults) private var currencyCode = AppSettings.defaultCurrencyCode
    @AppStorage(SettingsKey.monthlyBudget, store: AppGroup.defaults) private var monthlyBudget = 0.0

    @State private var input = AmountInput()
    @State private var isIncome = false
    @State private var selectedCategoryID: UUID?
    @State private var dayChoice = DayChoice.today
    @State private var pickedDate = Date()
    @State private var showDatePicker = false
    @State private var note = ""
    @State private var showNote = false
    @State private var showNewCategory = false
    @State private var lastSaved: Expense?
    @State private var savedTick = 0
    @FocusState private var noteFocused: Bool

    enum DayChoice { case today, yesterday, picked }

    var body: some View {
        VStack(spacing: 14) {
            header
            amountDisplay
            categoryStrip
            dateAndNote
            Spacer(minLength: 0)
            Keypad(onKey: { input.press($0) }, onClear: { input.clear() })
            saveButton
        }
        .padding(.horizontal, 16)
        .padding(.bottom, 8)
        .background(Theme.background.ignoresSafeArea())
        .sensoryFeedback(.selection, trigger: input)
        .sensoryFeedback(.success, trigger: savedTick)
        .overlay(alignment: .bottom) { undoToast }
        .sheet(isPresented: $showDatePicker) { datePickerSheet }
        .sheet(isPresented: $showNewCategory) { CategoryEditorView(category: nil) }
        .onAppear {
            if selectedCategoryID == nil { selectedCategoryID = categories.first?.id }
        }
        .onChange(of: categories.map(\.id)) { _, ids in
            if selectedCategoryID == nil || !ids.contains(selectedCategoryID!) { selectedCategoryID = ids.first }
        }
    }

    // MARK: - Sections

    private var header: some View {
        let summary = SpendSummary(expenses: expenses, cycle: .current(), budget: monthlyBudget)
        let streak = Streak.days(from: expenses)
        return HStack {
            if streak > 0 {
                Label("\(streak)", systemImage: "flame.fill")
                    .font(.subheadline.weight(.semibold))
                    .foregroundStyle(.orange)
                    .accessibilityLabel("\(streak) day streak")
            }
            Spacer()
            Text(summary.hasBudget
                 ? "\(Money.format(summary.perDayLeft, code: currencyCode))/day left"
                 : "Today \(Money.format(summary.todaySpent, code: currencyCode))")
                .font(.footnote)
                .foregroundStyle(Theme.secondaryText)
            Spacer()
            SettingsButton()
        }
        .frame(height: 32)
        .padding(.top, 4)
    }

    private var amountDisplay: some View {
        VStack(spacing: 8) {
            Picker("Type", selection: $isIncome) {
                Text("Spent").tag(false)
                Text("Received").tag(true)
            }
            .pickerStyle(.segmented)
            .frame(width: 200)

            HStack(alignment: .firstTextBaseline, spacing: 6) {
                Text(Money.symbol(for: currencyCode))
                    .font(.system(size: 36, weight: .semibold, design: .rounded))
                    .foregroundStyle(Theme.secondaryText)
                Text(input.display)
                    .font(.system(size: 64, weight: .bold, design: .rounded))
                    .foregroundStyle(isIncome ? Theme.income : .white)
                    .contentTransition(.numericText())
                    .animation(.snappy(duration: 0.15), value: input.display)
                    .lineLimit(1)
                    .minimumScaleFactor(0.5)
            }
            .accessibilityElement(children: .combine)
        }
        .padding(.top, 4)
    }

    private var categoryStrip: some View {
        ScrollViewReader { proxy in
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(categories) { category in
                        Chip(title: category.name, emoji: category.emoji, colorHex: category.colorHex,
                             isSelected: selectedCategoryID == category.id) {
                            selectedCategoryID = category.id
                        }
                        .id(category.id)
                    }
                    Chip(title: "New", emoji: "＋", isSelected: false) { showNewCategory = true }
                }
                .padding(.vertical, 2)
            }
            .onChange(of: selectedCategoryID) { _, id in
                withAnimation { proxy.scrollTo(id, anchor: .center) }
            }
        }
    }

    private var dateAndNote: some View {
        VStack(spacing: 10) {
            HStack(spacing: 8) {
                Chip(title: "Today", isSelected: dayChoice == .today) { dayChoice = .today }
                Chip(title: "Yesterday", isSelected: dayChoice == .yesterday) { dayChoice = .yesterday }
                Chip(title: dayChoice == .picked ? pickedDate.formatted(.dateTime.day().month()) : "Pick date",
                     isSelected: dayChoice == .picked) { showDatePicker = true }
                Spacer()
            }
            if showNote {
                TextField("Note (e.g. lunch with Aman)", text: $note)
                    .focused($noteFocused)
                    .submitLabel(.done)
                    .padding(12)
                    .background(Theme.surface, in: RoundedRectangle(cornerRadius: 12))
            } else {
                Button { showNote = true; noteFocused = true } label: {
                    Text("+ add note").font(.subheadline).foregroundStyle(Theme.secondaryText)
                }
                .frame(maxWidth: .infinity, alignment: .leading)
            }
        }
    }

    private var saveButton: some View {
        Button(action: save) {
            Text(isIncome ? "Save income" : "Save")
                .font(.headline)
                .frame(maxWidth: .infinity, minHeight: 54)
                .foregroundStyle(input.value > 0 ? .black : Theme.secondaryText)
                .background(
                    RoundedRectangle(cornerRadius: 18, style: .continuous)
                        .fill(input.value > 0 ? Theme.accent : Theme.surface)
                )
        }
        .disabled(input.value <= 0)
    }

    @ViewBuilder private var undoToast: some View {
        if let saved = lastSaved {
            HStack {
                Text("Noted \(Money.format(saved.amount, code: currencyCode)) · \(saved.categoryEmoji) \(saved.categoryName)")
                    .font(.subheadline.weight(.medium))
                    .lineLimit(1)
                Spacer()
                Button("Undo") { undo(saved) }.fontWeight(.bold)
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(Theme.surfaceHigh, in: Capsule())
            .padding(.horizontal, 20)
            .padding(.bottom, 80)
            .transition(.move(edge: .bottom).combined(with: .opacity))
        }
    }

    private var datePickerSheet: some View {
        NavigationStack {
            DatePicker("Date", selection: $pickedDate, in: ...Date(), displayedComponents: [.date, .hourAndMinute])
                .datePickerStyle(.graphical)
                .padding()
                .toolbar {
                    ToolbarItem(placement: .confirmationAction) {
                        Button("Done") { dayChoice = .picked; showDatePicker = false }
                    }
                }
        }
        .presentationDetents([.medium, .large])
    }

    // MARK: - Actions

    private var entryDate: Date {
        switch dayChoice {
        case .today: return .now
        case .yesterday: return Calendar.current.date(byAdding: .day, value: -1, to: .now) ?? .now
        case .picked: return pickedDate
        }
    }

    private func save() {
        guard input.value > 0 else { return }
        let category = categories.first { $0.id == selectedCategoryID }
        let expense = Expense(amount: input.value, isIncome: isIncome, date: entryDate,
                              note: note.trimmingCharacters(in: .whitespaces), category: category)
        context.insert(expense)
        try? context.save()
        WidgetCenter.shared.reloadAllTimelines()

        savedTick += 1
        input.clear()
        note = ""
        showNote = false
        noteFocused = false
        dayChoice = .today
        isIncome = false
        withAnimation(.spring) { lastSaved = expense }
        let id = expense.id
        Task {
            try? await Task.sleep(for: .seconds(3))
            if lastSaved?.id == id { withAnimation { lastSaved = nil } }
        }
    }

    private func undo(_ expense: Expense) {
        context.delete(expense)
        try? context.save()
        WidgetCenter.shared.reloadAllTimelines()
        withAnimation { lastSaved = nil }
    }
}
