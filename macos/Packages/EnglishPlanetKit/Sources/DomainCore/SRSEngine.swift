import Foundation

public enum SRSEngine {
    /// Matches web SRS_INTERVAL_DAYS = [0, 1, 3, 7, 14, 30]
    public static let intervalDays: [Int] = [0, 1, 3, 7, 14, 30]

    public static func status(for record: SRSRecordDTO?) -> SRSStatus {
        guard let record else { return .new }
        if record.status == .relearn { return .relearn }
        let total = record.correctCount + record.wrongCount
        if total == 0 { return .new }
        if record.mastery >= 4 && record.intervalIndex >= 4 { return .mastered }
        if record.mastery >= 2 && record.intervalIndex >= 2 { return .familiar }
        if record.wrongCount > record.correctCount && record.mastery <= 1 { return .relearn }
        return .learning
    }

    public static func accuracyPercent(for record: SRSRecordDTO?) -> Int {
        guard let record else { return 100 }
        let total = record.correctCount + record.wrongCount
        guard total > 0 else { return 100 }
        return Int((Double(record.correctCount) / Double(total) * 100.0).rounded())
    }

    public static func previewNextInterval(record: SRSRecordDTO?, isCorrect: Bool) -> (days: Int, label: String) {
        if !isCorrect {
            return (0, "2分钟后优先重学")
        }
        let existingIdx = record?.intervalIndex ?? 0
        let existingMastery = record?.mastery ?? 0
        let total = (record?.correctCount ?? 0) + (record?.wrongCount ?? 0) + 1
        let acc = Double((record?.correctCount ?? 0) + 1) / Double(total)

        var nextIdx = min(intervalDays.count - 1, existingIdx + 1)
        if acc >= 0.9 && existingMastery >= 2 && nextIdx < intervalDays.count - 1 && existingIdx >= 1 {
            nextIdx = min(intervalDays.count - 1, nextIdx + 1)
        } else if acc < 0.6 && existingIdx >= 2 {
            nextIdx = max(1, existingIdx)
        }

        let days = intervalDays[nextIdx]
        let label = days == 0 ? "4小时后当天巩固" : "\(days) 天后复习"
        return (days, label)
    }

    public static func updatedRecord(
        existing: SRSRecordDTO?,
        itemId: String,
        type: String,
        isCorrect: Bool,
        now: Date = .now
    ) -> SRSRecordDTO {
        let nowMs = Int64(now.timeIntervalSince1970 * 1000)
        let preview = previewNextInterval(existing: existing, isCorrect: isCorrect)
        let nextReviewMs: Int64
        if !isCorrect {
            nextReviewMs = nowMs + 120_000 // 2 minutes
        } else if preview.days == 0 {
            nextReviewMs = nowMs + 4 * 3_600_000 // 4 hours
        } else {
            nextReviewMs = nowMs + Int64(preview.days) * 86_400_000
        }

        let prevCorrect = existing?.correctCount ?? 0
        let prevWrong = existing?.wrongCount ?? 0
        let prevMastery = existing?.mastery ?? 0
        let prevIntervalIdx = existing?.intervalIndex ?? 0

        let nextMastery = isCorrect ? min(5, prevMastery + 1) : max(0, prevMastery - 1)
        let nextIntervalIdx: Int
        if !isCorrect {
            nextIntervalIdx = 0
        } else {
            nextIntervalIdx = intervalDays.firstIndex(of: preview.days) ?? min(intervalDays.count - 1, prevIntervalIdx + 1)
        }

        var draft = SRSRecordDTO(
            id: itemId,
            type: type,
            mastery: nextMastery,
            intervalIndex: nextIntervalIdx,
            status: isCorrect ? .learning : .relearn,
            lastReviewed: nowMs,
            nextReview: nextReviewMs,
            correctCount: prevCorrect + (isCorrect ? 1 : 0),
            wrongCount: prevWrong + (isCorrect ? 0 : 1)
        )
        draft.status = status(for: draft)
        return draft
    }

    private static func previewNextInterval(existing: SRSRecordDTO?, isCorrect: Bool) -> (days: Int, label: String) {
        previewNextInterval(record: existing, isCorrect: isCorrect)
    }
}
