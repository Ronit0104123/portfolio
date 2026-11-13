import SwiftUI

enum Theme {
    static let accent = Color(hex: "#C6F432")
    static let background = Color.black
    static let surface = Color(white: 0.10)
    static let surfaceHigh = Color(white: 0.16)
    static let stroke = Color(white: 0.22)
    static let secondaryText = Color(white: 0.58)
    static let danger = Color(hex: "#FF5C5C")
    static let income = Color(hex: "#5CD99A")

    static let categoryPalette: [String] = [
        "#FF8A3D", "#FFC93D", "#C6F432", "#5CD99A", "#3DD6D0",
        "#4DA3FF", "#8E7CFF", "#E36BFF", "#FF6B9A", "#B0B0B0",
    ]
}

extension Color {
    init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespacesAndNewlines)
        if s.hasPrefix("#") { s.removeFirst() }
        var value: UInt64 = 0
        Scanner(string: s).scanHexInt64(&value)
        self.init(
            red: Double((value >> 16) & 0xFF) / 255,
            green: Double((value >> 8) & 0xFF) / 255,
            blue: Double(value & 0xFF) / 255
        )
    }
}
