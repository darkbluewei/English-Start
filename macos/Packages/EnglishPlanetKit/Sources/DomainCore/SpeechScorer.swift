import Foundation

public struct SpeechScoreResult: Sendable, Equatable {
    public let scorePercent: Int
    public let matchedWords: [String]
    public let missedWords: [String]
    public let normalizedExpected: String
    public let normalizedSpoken: String

    public init(
        scorePercent: Int,
        matchedWords: [String],
        missedWords: [String],
        normalizedExpected: String,
        normalizedSpoken: String
    ) {
        self.scorePercent = scorePercent
        self.matchedWords = matchedWords
        self.missedWords = missedWords
        self.normalizedExpected = normalizedExpected
        self.normalizedSpoken = normalizedSpoken
    }

    public var ratingLabel: String {
        if scorePercent >= 90 { return "非常地道！" }
        if scorePercent >= 70 { return "表达清晰，继续保持" }
        if scorePercent >= 45 { return "再放慢一点多练一遍" }
        return "可以点慢速示范再跟读"
    }
}

/// Pure Foundation scorer comparing recognized spoken transcript with a target English sentence.
public enum SpeechScorer {
    public static func evaluate(expected: String, spoken: String) -> SpeechScoreResult {
        let expTokens = tokenize(expected)
        let spkTokens = tokenize(spoken)

        guard !expTokens.isEmpty else {
            return SpeechScoreResult(
                scorePercent: 0,
                matchedWords: [],
                missedWords: [],
                normalizedExpected: "",
                normalizedSpoken: spkTokens.joined(separator: " ")
            )
        }
        guard !spkTokens.isEmpty else {
            return SpeechScoreResult(
                scorePercent: 0,
                matchedWords: [],
                missedWords: expTokens,
                normalizedExpected: expTokens.joined(separator: " "),
                normalizedSpoken: ""
            )
        }

        var remaining = spkTokens
        var matched: [String] = []
        var missed: [String] = []

        for word in expTokens {
            if let exactIdx = remaining.firstIndex(of: word) {
                matched.append(word)
                remaining.remove(at: exactIdx)
            } else if let fuzzyIdx = remaining.firstIndex(where: { isFuzzyMatch($0, word) }) {
                matched.append(word)
                remaining.remove(at: fuzzyIdx)
            } else {
                missed.append(word)
            }
        }

        let recall = Double(matched.count) / Double(expTokens.count)
        let precision = min(1.0, Double(matched.count) / Double(max(1, spkTokens.count)))
        let weighted = recall * 0.8 + precision * 0.2
        let score = min(100, max(0, Int((weighted * 100.0).rounded())))

        return SpeechScoreResult(
            scorePercent: score,
            matchedWords: matched,
            missedWords: missed,
            normalizedExpected: expTokens.joined(separator: " "),
            normalizedSpoken: spkTokens.joined(separator: " ")
        )
    }

    private static func tokenize(_ text: String) -> [String] {
        let lowered = text
            .lowercased()
            .replacingOccurrences(of: "’", with: "'")
            .replacingOccurrences(of: "i'm", with: "i am")
            .replacingOccurrences(of: "don't", with: "do not")
            .replacingOccurrences(of: "can't", with: "cannot")
            .replacingOccurrences(of: "it's", with: "it is")
            .replacingOccurrences(of: "what's", with: "what is")
            .replacingOccurrences(of: "you're", with: "you are")
            .replacingOccurrences(of: "we're", with: "we are")
            .replacingOccurrences(of: "that's", with: "that is")

        return lowered
            .components(separatedBy: CharacterSet.alphanumerics.inverted)
            .filter { !$0.isEmpty }
    }

    private static func isFuzzyMatch(_ a: String, _ b: String) -> Bool {
        if a == b { return true }
        let maxLen = max(a.count, b.count)
        guard maxLen >= 4 else { return false }
        let dist = levenshtein(a, b)
        return dist <= 1 || (maxLen >= 7 && dist <= 2)
    }

    private static func levenshtein(_ s1: String, _ s2: String) -> Int {
        let a = Array(s1)
        let b = Array(s2)
        if a.isEmpty { return b.count }
        if b.isEmpty { return a.count }
        var dp = Array(0...b.count)
        for i in 1...a.count {
            var prev = dp[0]
            dp[0] = i
            for j in 1...b.count {
                let temp = dp[j]
                if a[i - 1] == b[j - 1] {
                    dp[j] = prev
                } else {
                    dp[j] = min(prev, min(dp[j], dp[j - 1])) + 1
                }
                prev = temp
            }
        }
        return dp[b.count]
    }
}
