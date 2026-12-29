import Foundation

/// Tracks seconds of audio sent to Groq today; resets when the calendar day changes (midnight).
public final class UsageTracker {
    public static let dailyLimitSeconds: Double = 28_800

    private let defaults: UserDefaults
    private let calendar: Calendar
    private let now: () -> Date
    private let secondsKey = "usage.seconds"
    private let dayKey = "usage.day"

    public init(defaults: UserDefaults = .standard,
                calendar: Calendar = .current,
                now: @escaping () -> Date = Date.init) {
        self.defaults = defaults
        self.calendar = calendar
        self.now = now
    }

    private var todayStamp: String {
        let c = calendar.dateComponents([.year, .month, .day], from: now())
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }

    private func rolloverIfNeeded() {
        if defaults.string(forKey: dayKey) != todayStamp {
            defaults.set(todayStamp, forKey: dayKey)
            defaults.set(0.0, forKey: secondsKey)
        }
    }

    public var secondsToday: Double {
        rolloverIfNeeded()
        return defaults.double(forKey: secondsKey)
    }

    public var fraction: Double {
        min(1, secondsToday / Self.dailyLimitSeconds)
    }

    public func add(seconds: Double) {
        guard seconds > 0 else { return }
        rolloverIfNeeded()
        defaults.set(defaults.double(forKey: secondsKey) + seconds, forKey: secondsKey)
    }

    public func reset() {
        defaults.set(todayStamp, forKey: dayKey)
        defaults.set(0.0, forKey: secondsKey)
    }
}
