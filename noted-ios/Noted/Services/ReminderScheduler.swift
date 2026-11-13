import Foundation
import UserNotifications

enum ReminderScheduler {
    private static let id = "noted.daily-reminder"

    /// Returns false if the user hasn't allowed notifications.
    static func schedule(hour: Int, minute: Int) async -> Bool {
        let center = UNUserNotificationCenter.current()
        let granted = (try? await center.requestAuthorization(options: [.alert, .sound])) ?? false
        guard granted else { return false }

        let content = UNMutableNotificationContent()
        content.title = "Anything to note today?"
        content.body = "Takes 3 seconds. Keep your streak going 🔥"
        content.sound = .default

        var time = DateComponents()
        time.hour = hour
        time.minute = minute
        let request = UNNotificationRequest(
            identifier: id, content: content,
            trigger: UNCalendarNotificationTrigger(dateMatching: time, repeats: true)
        )
        center.removePendingNotificationRequests(withIdentifiers: [id])
        try? await center.add(request)
        return true
    }

    static func cancel() {
        UNUserNotificationCenter.current().removePendingNotificationRequests(withIdentifiers: [id])
    }
}
