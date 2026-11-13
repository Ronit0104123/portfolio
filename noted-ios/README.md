# Noted: iOS expense tracker

Log any spend in about 3 seconds. SwiftUI + SwiftData + App Intents + WidgetKit + StoreKit 2. iOS 18+.

## What's in it

| Free (growth) | Pro (money) |
|---|---|
| Keypad logging, categories, notes, past dates, income | Category donut + daily bar chart |
| **Back Tap / Action Button / Siri** "Log Expense" (asks amount → category, never opens the app) | Month-end projection and "▲12% vs last month" |
| **Bank / UPI SMS auto-log** through a Shortcuts automation, auto-categorised by keyword | Browse past cycles |
| Monthly budget, "₹X/day left", salary-day cycle (1st–28th) | CSV export |
| Home + Lock Screen widgets, **Control Center button** | |
| Streaks 🔥, daily reminder, History search/filter, edit/undo | |

Pro is unlocked free for the first 7 days, then the paywall offers Lifetime / Yearly / Monthly.

```
Shared/         models, store (App Group), budget math, SMS parser. Compiled into app + widgets
Noted/          app: App/, Views/, Intents/ (Shortcuts + Siri), Store/ (StoreKit), Services/
NotedWidgets/   home/lock-screen widget + Control Center control
project.yml     XcodeGen spec → generates Noted.xcodeproj
```

## Run it on your iPhone

1. `brew install xcodegen` and then `cd noted-ios && xcodegen`
2. Open `Noted.xcodeproj`. In **Signing & Capabilities**, pick your team for both targets.
   Put the Team ID in `project.yml` → `DEVELOPMENT_TEAM` so regenerating keeps it.
3. If `com.ronitjain.noted` is taken, change the bundle IDs **and** the App Group
   (`group.com.ronitjain.noted`) in `project.yml` and `Shared/SharedStore.swift`.
4. Plug in your iPhone and run. To test purchases without App Store Connect:
   File → New → StoreKit Configuration File, add the 3 product IDs below, and select it in
   Scheme → Run → Options → StoreKit Configuration.

## Ship it to the App Store

1. **Apple Developer Program**: developer.apple.com/programs ($99/yr).
2. **App Store Connect** → My Apps → + → New App: pick bundle ID `com.ronitjain.noted`. The name must be
   unique, e.g. "Noted: Daily Expense Tracker".
3. **Agreements, Tax & Banking**: sign the Paid Apps agreement, add your bank account and PAN. Then apply for the
   **App Store Small Business Program** (15% instead of 30%).
4. **In-app purchases** (Monetization):
   - Non-consumable `com.ronitjain.noted.pro.lifetime`: suggested ₹999
   - Subscription group "Noted Pro":
     - `com.ronitjain.noted.pro.yearly`: ₹399, with a 1-week free trial intro offer
     - `com.ronitjain.noted.pro.monthly`: ₹59
   - Each needs a display name, a description and a review screenshot (screenshot of the paywall).
5. In Xcode: Product → **Archive** → Distribute → App Store Connect → Upload. Test it through **TestFlight**.
6. Listing:
   - 6.9" iPhone screenshots
   - description and keywords: `expense tracker, budget, money, spending, upi, sms, daily expense, back tap`
   - Privacy Policy URL `https://ronitjain.dev/noted/privacy`
   - Support URL `https://ronitjain.dev/noted/support`
   - App Privacy: **Data Not Collected**
   - Age rating 4+, category Finance
   - For the review notes, explain how to try Back Tap / the SMS action, and attach the IAPs to the version.
7. Submit. Review usually takes 24–48 h.

## Ideas for v1.1
- iCloud sync (the models are already CloudKit-compatible, so turn on `cloudKitDatabase: .automatic` + the iCloud capability)
- One-tap iCloud Shortcut links for Back Tap and the SMS automation
- Per-category budgets, recurring bills, split with friends, receipt scan
