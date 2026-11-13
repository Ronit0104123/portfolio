import SwiftUI
import UIKit

struct Card<Content: View>: View {
    @ViewBuilder var content: Content

    var body: some View {
        VStack(alignment: .leading, spacing: 12) { content }
            .padding(16)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(Theme.surface, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}

struct Chip: View {
    let title: String
    var emoji: String? = nil
    var colorHex: String? = nil
    var isSelected: Bool
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 6) {
                if let emoji { Text(emoji) }
                Text(title).fontWeight(.semibold)
            }
            .font(.subheadline)
            .padding(.horizontal, 14)
            .padding(.vertical, 9)
            .foregroundStyle(isSelected ? .white : Theme.secondaryText)
            .background(
                Capsule().fill(isSelected ? tint.opacity(0.18) : Theme.surfaceHigh)
            )
            .overlay(Capsule().strokeBorder(isSelected ? tint : .clear, lineWidth: 1.5))
        }
        .buttonStyle(.plain)
    }

    private var tint: Color { colorHex.map(Color.init(hex:)) ?? Theme.accent }
}

struct CategoryBadge: View {
    let emoji: String
    let colorHex: String
    var size: CGFloat = 40

    var body: some View {
        Text(emoji)
            .font(.system(size: size * 0.48))
            .frame(width: size, height: size)
            .background(Color(hex: colorHex).opacity(0.18), in: Circle())
    }
}

struct BudgetBar: View {
    let progress: Double

    var body: some View {
        GeometryReader { geo in
            ZStack(alignment: .leading) {
                Capsule().fill(Theme.surfaceHigh)
                Capsule()
                    .fill(progress > 1 ? Theme.danger : (progress > 0.85 ? Color.orange : Theme.accent))
                    .frame(width: geo.size.width * min(1, max(0, progress)))
            }
        }
        .frame(height: 8)
    }
}

/// Blurs Pro-only content and puts an unlock card on top.
struct ProLocked<Content: View>: View {
    let isLocked: Bool
    let message: String
    @ViewBuilder var content: Content
    @Environment(Router.self) private var router

    var body: some View {
        if isLocked {
            content
                .blur(radius: 10)
                .allowsHitTesting(false)
                .overlay {
                    VStack(spacing: 10) {
                        Image(systemName: "lock.fill").font(.title2).foregroundStyle(Theme.accent)
                        Text(message).font(.subheadline).multilineTextAlignment(.center)
                        Button("Unlock with Pro") { router.showPaywall = true }
                            .buttonStyle(.borderedProminent)
                            .foregroundStyle(.black)
                    }
                    .padding(20)
                }
        } else {
            content
        }
    }
}

struct SettingsButton: View {
    @Environment(Router.self) private var router

    var body: some View {
        Button { router.showSettings = true } label: {
            Image(systemName: "gearshape.fill").foregroundStyle(Theme.secondaryText)
        }
        .accessibilityLabel("Settings")
    }
}

struct ActivityView: UIViewControllerRepresentable {
    let items: [Any]

    func makeUIViewController(context: Context) -> UIActivityViewController {
        UIActivityViewController(activityItems: items, applicationActivities: nil)
    }

    func updateUIViewController(_ controller: UIActivityViewController, context: Context) {}
}

struct ShareFile: Identifiable {
    let id = UUID()
    let url: URL
}
