import SwiftUI

enum KeypadKey: Hashable {
    case digit(String), dot, delete

    var label: String {
        switch self {
        case .digit(let d): return d
        case .dot: return "."
        case .delete: return ""
        }
    }
}

/// Amount entry as a string so "12." and "12.5" display while typing.
struct AmountInput: Equatable {
    private(set) var text = ""

    var value: Double { Double(text) ?? 0 }
    var display: String { text.isEmpty ? "0" : text }

    mutating func press(_ key: KeypadKey) {
        switch key {
        case .digit(let d):
            if let dot = text.firstIndex(of: ".") {
                guard text.distance(from: dot, to: text.endIndex) <= 2 else { return }
            } else if text.count >= 8 {
                return
            }
            text = (text == "0") ? d : text + d
        case .dot:
            guard !text.contains(".") else { return }
            text = text.isEmpty ? "0." : text + "."
        case .delete:
            if !text.isEmpty { text.removeLast() }
        }
    }

    mutating func clear() { text = "" }
}

struct Keypad: View {
    let onKey: (KeypadKey) -> Void
    let onClear: () -> Void

    private let rows: [[KeypadKey]] = [
        [.digit("1"), .digit("2"), .digit("3")],
        [.digit("4"), .digit("5"), .digit("6")],
        [.digit("7"), .digit("8"), .digit("9")],
        [.dot, .digit("0"), .delete],
    ]

    var body: some View {
        VStack(spacing: 10) {
            ForEach(rows, id: \.self) { row in
                HStack(spacing: 10) {
                    ForEach(row, id: \.self) { key in
                        Button { onKey(key) } label: {
                            Group {
                                if key == .delete {
                                    Image(systemName: "delete.left")
                                } else {
                                    Text(key.label)
                                }
                            }
                            .font(.system(size: 28, weight: .medium, design: .rounded))
                            .frame(maxWidth: .infinity, minHeight: 50, maxHeight: 62)
                        }
                        .buttonStyle(KeyStyle())
                        .simultaneousGesture(
                            LongPressGesture(minimumDuration: 0.5).onEnded { _ in
                                if key == .delete { onClear() }
                            }
                        )
                        .accessibilityLabel(key == .delete ? "Delete" : key.label)
                    }
                }
            }
        }
    }
}

private struct KeyStyle: ButtonStyle {
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .foregroundStyle(.white)
            .background(
                RoundedRectangle(cornerRadius: 16, style: .continuous)
                    .fill(configuration.isPressed ? Theme.stroke : Theme.surface)
            )
            .scaleEffect(configuration.isPressed ? 0.96 : 1)
            .animation(.easeOut(duration: 0.08), value: configuration.isPressed)
    }
}
