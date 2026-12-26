import Foundation

public struct SpeechScoreResult: Sendable, Equatable {
    public let scorePercent: Int
    public let matchedWords: [String]
    public let missedWords: [String]
    public let normalizedExpected: String
    public let normalizedSpoken: String
    public let chinlishPronunciationTips: [String]

    public init(
        scorePercent: Int,
        matchedWords: [String],
        missedWords: [String],
        normalizedExpected: String,
        normalizedSpoken: String,
        chinlishPronunciationTips: [String] = []
    ) {
        self.scorePercent = scorePercent
        self.matchedWords = matchedWords
        self.missedWords = missedWords
        self.normalizedExpected = normalizedExpected
        self.normalizedSpoken = normalizedSpoken
        self.chinlishPronunciationTips = chinlishPronunciationTips
    }

    public var ratingLabel: String {
        if scorePercent >= 90 { return "非常地道，母语者听着很舒服！" }
        if scorePercent >= 70 { return "意思表达得很清楚，再顺一遍节奏会更自然" }
        if scorePercent >= 45 { return "放慢一点，把关键词和尾音发出来再试一次" }
        return "先点「影子跟读」听一遍节奏，不用怕犯错，张口就赢了"
    }
}

/// Pure Foundation scorer comparing recognized spoken transcript with a target English sentence,
/// with native spoken-reduction normalization and targeted coaching tips for Chinese learners.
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
                normalizedSpoken: "",
                chinlishPronunciationTips: generatePronunciationTips(for: expTokens)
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
            normalizedSpoken: spkTokens.joined(separator: " "),
            chinlishPronunciationTips: generatePronunciationTips(for: missed)
        )
    }

    private static let spokenEquivalences: [(String, String)] = [
        // Informal reductions — never penalize learners for sounding natural!
        ("gonna", "going to"),
        ("wanna", "want to"),
        ("gotta", "got to"),
        ("kinda", "kind of"),
        ("sorta", "sort of"),
        ("lemme", "let me"),
        ("gimme", "give me"),
        ("dunno", "do not know"),
        ("outta", "out of"),
        ("lotsa", "lots of"),
        ("cuppa", "cup of"),
        ("coulda", "could have"),
        ("woulda", "would have"),
        ("shoulda", "should have"),
        ("oughta", "ought to"),
        // Negatives
        ("didn't", "did not"),
        ("doesn't", "does not"),
        ("don't", "do not"),
        ("can't", "cannot"),
        ("won't", "will not"),
        ("wouldn't", "would not"),
        ("couldn't", "could not"),
        ("shouldn't", "should not"),
        ("isn't", "is not"),
        ("aren't", "are not"),
        ("wasn't", "was not"),
        ("weren't", "were not"),
        ("haven't", "have not"),
        ("hasn't", "has not"),
        ("hadn't", "had not"),
        // Be / Have / Will / Would contractions
        ("i'm", "i am"),
        ("you're", "you are"),
        ("we're", "we are"),
        ("they're", "they are"),
        ("he's", "he is"),
        ("she's", "she is"),
        ("it's", "it is"),
        ("that's", "that is"),
        ("what's", "what is"),
        ("there's", "there is"),
        ("here's", "here is"),
        ("who's", "who is"),
        ("where's", "where is"),
        ("how's", "how is"),
        ("let's", "let us"),
        ("i'll", "i will"),
        ("you'll", "you will"),
        ("we'll", "we will"),
        ("they'll", "they will"),
        ("he'll", "he will"),
        ("she'll", "she will"),
        ("i've", "i have"),
        ("you've", "you have"),
        ("we've", "we have"),
        ("they've", "they have"),
        ("i'd", "i would"),
        ("you'd", "you would"),
        ("we'd", "we would"),
        ("they'd", "they would"),
        ("he'd", "he would"),
        ("she'd", "she would"),
    ]

    private static func tokenize(_ text: String) -> [String] {
        var lowered = text
            .lowercased()
            .replacingOccurrences(of: "’", with: "'")
            .replacingOccurrences(of: "cannot", with: "can not")

        for (shortForm, expanded) in spokenEquivalences {
            let safeExpanded = expanded == "cannot" ? "can not" : expanded
            lowered = lowered.replacingOccurrences(of: shortForm, with: safeExpanded)
        }

        return lowered
            .components(separatedBy: CharacterSet.alphanumerics.inverted)
            .filter { !$0.isEmpty }
    }

    /// Diagnoses classic pronunciation hurdles experienced by native Mandarin speakers.
    public static func generatePronunciationTips(for missedWords: [String]) -> [String] {
        guard !missedWords.isEmpty else { return [] }
        var tips: [String] = []
        var usedCategories: Set<String> = []

        for raw in missedWords {
            let w = raw.lowercased()
            if w.contains("th") && !usedCategories.contains("th") {
                usedCategories.insert("th")
                tips.append("「\(raw)」含 th 咬舌音：舌尖轻抵上下门牙之间往外送气，别读成 s/z 或 d/t。")
            } else if w.contains("v") && !usedCategories.contains("v") {
                usedCategories.insert("v")
                tips.append("「\(raw)」含 v 唇齿音：上门牙轻轻碰到下嘴唇并震动声带，不要噘嘴读成 w。")
            } else if (w.hasPrefix("r") || w.contains("rl")) && !usedCategories.contains("r") {
                usedCategories.insert("r")
                tips.append("「\(raw)」含 r 卷舌音：双唇微圆、舌尖微微上翘但别顶到上腭，注意别和 l 混淆。")
            } else if (w.hasSuffix("ts") || w.hasSuffix("ds") || w.hasSuffix("nd") || w.hasSuffix("st") || w.hasSuffix("ed")) && !usedCategories.contains("end") {
                usedCategories.insert("end")
                tips.append("「\(raw)」注意词尾辅音：轻收尾音即可，千万别在末尾硬加中文的“得/特”元音尾巴。")
            } else if (w.hasSuffix("l") || w.contains("ll")) && !usedCategories.contains("dark_l") {
                usedCategories.insert("dark_l")
                tips.append("「\(raw)」含模糊 l 音：收尾时舌尖抵住上齿龈根部停顿半拍，别吞掉或读成“欧”。")
            }
            if tips.count >= 3 { break }
        }
        return tips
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
