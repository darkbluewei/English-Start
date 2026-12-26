import Foundation

public enum SRSRating: String, Sendable, CaseIterable {
    case again
    case good
    case easy
}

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
        previewNextInterval(record: record, rating: isCorrect ? .good : .again)
    }

    public static func previewNextInterval(record: SRSRecordDTO?, rating: SRSRating) -> (days: Int, label: String) {
        switch rating {
        case .again:
            return (0, "2分钟后优先重学")
        case .easy:
            let existingIdx = record?.intervalIndex ?? 0
            let nextIdx = max(3, min(intervalDays.count - 1, existingIdx + 2))
            let days = intervalDays[nextIdx]
            return (days, "\(days) 天后再见（已跳过入门）")
        case .good:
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
    }

    public static func updatedRecord(
        existing: SRSRecordDTO?,
        itemId: String,
        type: String,
        isCorrect: Bool,
        now: Date = .now
    ) -> SRSRecordDTO {
        updatedRecord(
            existing: existing,
            itemId: itemId,
            type: type,
            rating: isCorrect ? .good : .again,
            now: now
        )
    }

    public static func updatedRecord(
        existing: SRSRecordDTO?,
        itemId: String,
        type: String,
        rating: SRSRating,
        now: Date = .now
    ) -> SRSRecordDTO {
        let nowMs = Int64(now.timeIntervalSince1970 * 1000)
        let preview = previewNextInterval(record: existing, rating: rating)
        let isCorrect = rating != .again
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

        let nextMastery: Int
        switch rating {
        case .again: nextMastery = max(0, prevMastery - 1)
        case .good: nextMastery = min(5, prevMastery + 1)
        case .easy: nextMastery = min(5, max(3, prevMastery + 2))
        }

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
}
