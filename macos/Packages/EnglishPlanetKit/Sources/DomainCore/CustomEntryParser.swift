import Foundation

public enum ImportEntryKind: String, Codable, Sendable {
    case vocab
    case phrase
}

public enum ImportMode: String, Codable, Sendable {
    case auto
    case vocab
    case phrase
}

public struct ParsedImportCandidate: Sendable, Identifiable {
    public var id: String { "\(rowNumber)_\(kind.rawValue)_\(english)" }
    public let rowNumber: Int
    public let kind: ImportEntryKind
    public let english: String
    public let chinese: String
    public let duplicate: Bool
    public let duplicateReason: String?
    public let vocab: VocabItem?
    public let phrase: PhraseItem?
}

public struct SkippedImportRow: Sendable, Identifiable {
    public var id: String { "\(rowNumber)_\(raw)" }
    public let rowNumber: Int
    public let raw: String
    public let reason: String
}

public struct ParseImportResult: Sendable {
    public let candidates: [ParsedImportCandidate]
    public let skippedRows: [SkippedImportRow]
    public let formatDetected: String
}

public enum CustomEntryParser {
    private static let headerAliases: [String: String] = [
        "type": "type", "kind": "type", "类型": "type", "类别": "type",
        "word": "english", "en": "english", "english": "english", "单词": "english", "英文": "english", "短语": "english", "词条": "english",
        "meaning": "chinese", "zh": "chinese", "chinese": "chinese", "中文": "chinese", "释义": "chinese", "翻译": "chinese", "中文释义": "chinese",
        "ipa": "ipa", "phonetic": "ipa", "音标": "ipa",
        "pos": "pos", "词性": "pos",
        "theme": "categoryOrTheme", "category": "categoryOrTheme", "主题": "categoryOrTheme", "分类": "categoryOrTheme", "主题或分类": "categoryOrTheme",
        "scene": "scene", "场景": "scene", "使用场景": "scene",
        "example": "example", "例句": "example",
        "examplezh": "exampleZh", "example_zh": "exampleZh", "例句中文": "exampleZh", "例句翻译": "exampleZh",
        "collocation": "collocation", "搭配": "collocation", "常用搭配": "collocation",
        "tip": "tip", "mistaketip": "tip", "confusabletip": "tip", "note": "tip", "备注": "tip", "提示": "tip",
        "emoji": "emoji", "图标": "emoji",
        "register": "register", "语体": "register",
    ]

    public static func sampleImportText() -> String {
        [
            "类型,英文,中文,音标,主题或分类,例句,例句中文",
            "单词,solenoid,电磁阀,/ˈsoʊlənɔɪd/,工作与学习,Check the ink solenoid valve before starting.,开机前请先检查供墨电磁阀。",
            "单词,purge,排墨清洗,/pɜːrdʒ/,工作与学习,Run a quick purge cycle to clear the ink line.,执行一次快速排墨清洗以疏通墨路。",
            "短语,Please keep the printhead clean after work.,下班后请保持喷头清洁。,/,工作,现场交接培训时提醒客户,",
            "短语,Could you press the green button to start?,请问能按一下绿色按钮开机吗？,/,工作,指导操作员开机调试,",
        ].joined(separator: "\n")
    }

    public static func csvTemplateContent() -> String {
        "\u{FEFF}" + sampleImportText() + "\n"
    }

    public static func parse(
        rawInput: String,
        mode: ImportMode,
        existingBuiltInVocab: [VocabItem],
        existingBuiltInPhrases: [PhraseItem],
        existingCustomVocab: [VocabItem],
        existingCustomPhrases: [PhraseItem]
    ) -> ParseImportResult {
        let cleaned = rawInput
            .replacingOccurrences(of: "\u{FEFF}", with: "")
            .trimmingCharacters(in: .whitespacesAndNewlines)

        guard !cleaned.isEmpty else {
            return ParseImportResult(candidates: [], skippedRows: [], formatDetected: "delimited")
        }

        var existingVocabSet = Set((existingBuiltInVocab + existingCustomVocab).map { $0.word.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() })
        var existingPhraseSet = Set((existingBuiltInPhrases + existingCustomPhrases).map { $0.en.trimmingCharacters(in: .whitespacesAndNewlines).lowercased() })

        var candidates: [ParsedImportCandidate] = []
        var skipped: [SkippedImportRow] = []

        func appendCandidate(
            row: Int,
            rawLabel: String,
            kind: ImportEntryKind,
            english: String,
            chinese: String,
            ipa: String = "",
            pos: String = "n./v.",
            themeOrCategory: String = "",
            scene: String = "",
            example: String = "",
            exampleZh: String = "",
            collocation: String = "",
            tip: String = "",
            emoji: String = "",
            register: String = "通用"
        ) {
            let en = english.trimmingCharacters(in: .whitespacesAndNewlines)
            let zh = chinese.trimmingCharacters(in: .whitespacesAndNewlines)
            guard !en.isEmpty, !zh.isEmpty else {
                skipped.append(SkippedImportRow(rowNumber: row, raw: String(rawLabel.prefix(80)), reason: "缺少英文或中文释义"))
                return
            }

            let key = en.lowercased()
            if kind == .vocab {
                let isDup = existingVocabSet.contains(key)
                if !isDup { existingVocabSet.insert(key) }
                let id = "cv_\(stableHash(key))"
                let item = VocabItem(
                    id: id,
                    word: en,
                    ipa: ipa.isEmpty ? "/\(en)/" : ipa,
                    pos: pos.isEmpty ? "n./v." : pos,
                    meaning: zh,
                    theme: themeOrCategory.isEmpty ? "工作与学习" : themeOrCategory,
                    themes: [themeOrCategory.isEmpty ? "工作与学习" : themeOrCategory],
                    cefr: "A2",
                    emoji: emoji.isEmpty ? "📝" : emoji,
                    example: example.isEmpty ? "Let's practice using \(en) in a real sentence." : example,
                    exampleZh: exampleZh.isEmpty ? "让我们在实际句子中练习使用「\(en)」。" : exampleZh,
                    collocation: collocation,
                    confusableTip: tip.isEmpty ? "自定义导入词条，已同步至词库、复习与游戏。" : tip,
                    isCustomImported: true
                )
                candidates.append(ParsedImportCandidate(
                    rowNumber: row,
                    kind: .vocab,
                    english: en,
                    chinese: zh,
                    duplicate: isDup,
                    duplicateReason: isDup ? "词库中已存在该单词或本批次重复" : nil,
                    vocab: item,
                    phrase: nil
                ))
            } else {
                let isDup = existingPhraseSet.contains(key)
                if !isDup { existingPhraseSet.insert(key) }
                let id = "cp_\(stableHash(key))"
                let item = PhraseItem(
                    id: id,
                    en: en,
                    ipa: ipa.isEmpty ? "/" : ipa,
                    zh: zh,
                    category: themeOrCategory.isEmpty ? "日常交流" : themeOrCategory,
                    scene: scene.isEmpty ? "日常高频自建场景" : scene,
                    register: register.isEmpty ? "通用" : register,
                    alternatives: [en],
                    dialogue: PhraseDialogue(
                        speakerA: en,
                        speakerAZh: zh,
                        speakerB: "Got it, thank you!",
                        speakerBZh: "明白了，谢谢！"
                    ),
                    mistakeTip: tip.isEmpty ? "自定义导入短语，已同步至口语、复习与检索。" : tip,
                    isCustomImported: true
                )
                candidates.append(ParsedImportCandidate(
                    rowNumber: row,
                    kind: .phrase,
                    english: en,
                    chinese: zh,
                    duplicate: isDup,
                    duplicateReason: isDup ? "短语库中已存在该表达或本批次重复" : nil,
                    vocab: nil,
                    phrase: item
                ))
            }
        }

        // 1. Try JSON payload if starts with { or [
        if cleaned.hasPrefix("{") || cleaned.hasPrefix("[") {
            if let data = cleaned.data(using: .utf8),
               let jsonObj = try? JSONSerialization.jsonObject(with: data) {
                var items: [[String: Any]] = []
                if let arr = jsonObj as? [[String: Any]] {
                    items = arr
                } else if let dict = jsonObj as? [String: Any] {
                    for (key, forced) in [("vocab", "vocab"), ("customVocabWords", "vocab"), ("phrases", "phrase"), ("customPhrases", "phrase")] {
                        if let list = dict[key] as? [[String: Any]] {
                            items.append(contentsOf: list.map { var m = $0; m["__forcedKind"] = forced; return m })
                        }
                    }
                    if let entries = dict["entries"] as? [[String: Any]] {
                        items.append(contentsOf: entries)
                    }
                }
                if !items.isEmpty {
                    for (idx, rec) in items.enumerated() {
                        let en = (rec["word"] as? String) ?? (rec["en"] as? String) ?? (rec["english"] as? String) ?? ""
                        let zh = (rec["meaning"] as? String) ?? (rec["zh"] as? String) ?? (rec["chinese"] as? String) ?? ""
                        let explicit = (rec["__forcedKind"] as? String)
                            ?? (rec["type"] as? String)
                            ?? (rec["kind"] as? String)
                            ?? ((rec["word"] != nil && rec["en"] == nil) ? "vocab" : (rec["en"] != nil && rec["word"] == nil ? "phrase" : ""))
                        let kind: ImportEntryKind = mode == .auto ? detectKindAuto(english: en, explicit: explicit) : (mode == .vocab ? .vocab : .phrase)
                        appendCandidate(
                            row: idx + 1,
                            rawLabel: en,
                            kind: kind,
                            english: en,
                            chinese: zh,
                            ipa: (rec["ipa"] as? String) ?? "",
                            pos: (rec["pos"] as? String) ?? "n./v.",
                            themeOrCategory: (rec["category"] as? String) ?? (rec["theme"] as? String) ?? "",
                            scene: (rec["scene"] as? String) ?? "",
                            example: (rec["example"] as? String) ?? "",
                            exampleZh: (rec["exampleZh"] as? String) ?? "",
                            collocation: (rec["collocation"] as? String) ?? "",
                            tip: (rec["confusableTip"] as? String) ?? (rec["mistakeTip"] as? String) ?? (rec["note"] as? String) ?? "",
                            emoji: (rec["emoji"] as? String) ?? "",
                            register: (rec["register"] as? String) ?? "通用"
                        )
                    }
                    return ParseImportResult(candidates: candidates, skippedRows: skipped, formatDetected: "json")
                }
            }
        }

        // 2. Line-based CSV / TSV / Pipe / Equals parser
        let lines = cleaned.components(separatedBy: .newlines).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
        let globalDelimiter = detectDelimiter(lines: lines)
        var headerMap: [String]? = nil

        for (idx, line) in lines.enumerated() {
            if line.hasPrefix("#") || line.hasPrefix("//") { continue }
            let delimiter = headerMap != nil ? globalDelimiter : detectLineDelimiter(line: line, fallback: globalDelimiter)
            let cols: [String] = (delimiter == "——" || delimiter == "=")
                ? line.components(separatedBy: delimiter).map { $0.trimmingCharacters(in: .whitespaces) }
                : parseCSVLine(line, delimiter: Character(delimiter))

            if idx == 0 && looksLikeHeaderRow(cols) {
                headerMap = cols.map { col in
                    let norm = col.trimmingCharacters(in: .whitespacesAndNewlines).lowercased().replacingOccurrences(of: " ", with: "")
                    return headerAliases[norm] ?? headerAliases[col.trimmingCharacters(in: .whitespacesAndNewlines)] ?? ""
                }
                continue
            }

            if let map = headerMap {
                var record: [String: String] = [:]
                for (cIdx, key) in map.enumerated() where !key.isEmpty && cIdx < cols.count {
                    record[key] = cols[cIdx]
                }
                let en = record["english"] ?? ""
                let zh = record["chinese"] ?? ""
                let kind: ImportEntryKind = mode == .auto ? detectKindAuto(english: en, explicit: record["type"]) : (mode == .vocab ? .vocab : .phrase)
                appendCandidate(
                    row: idx + 1,
                    rawLabel: line,
                    kind: kind,
                    english: en,
                    chinese: zh,
                    ipa: record["ipa"] ?? "",
                    pos: record["pos"] ?? "",
                    themeOrCategory: record["categoryOrTheme"] ?? "",
                    scene: record["scene"] ?? "",
                    example: record["example"] ?? "",
                    exampleZh: record["exampleZh"] ?? "",
                    collocation: record["collocation"] ?? "",
                    tip: record["tip"] ?? "",
                    emoji: record["emoji"] ?? "",
                    register: record["register"] ?? "通用"
                )
            } else {
                let firstLower = (cols.first ?? "").lowercased()
                let hasLeadingType = ["word", "vocab", "单词", "词汇", "phrase", "sentence", "短语", "句子", "口语"].contains(firstLower)
                let offset = hasLeadingType ? 1 : 0
                let en = cols.indices.contains(offset) ? cols[offset] : ""
                let zh = cols.indices.contains(offset + 1) ? cols[offset + 1] : ""
                let col3 = cols.indices.contains(offset + 2) ? cols[offset + 2] : ""
                let col4 = cols.indices.contains(offset + 3) ? cols[offset + 3] : ""
                let col5 = cols.indices.contains(offset + 4) ? cols[offset + 4] : ""
                let col6 = cols.indices.contains(offset + 5) ? cols[offset + 5] : ""

                var ipa = col3
                var theme = col4
                if !col3.isEmpty && !col3.contains("/") && col4.isEmpty {
                    ipa = ""
                    theme = col3
                }

                let explicit = hasLeadingType ? cols.first : nil
                let kind: ImportEntryKind = mode == .auto ? detectKindAuto(english: en, explicit: explicit) : (mode == .vocab ? .vocab : .phrase)
                appendCandidate(
                    row: idx + 1,
                    rawLabel: line,
                    kind: kind,
                    english: en,
                    chinese: zh,
                    ipa: ipa,
                    themeOrCategory: theme,
                    example: col5,
                    exampleZh: col6
                )
            }
        }

        return ParseImportResult(candidates: candidates, skippedRows: skipped, formatDetected: "delimited")
    }

    private static func parseCSVLine(_ line: String, delimiter: Character) -> [String] {
        var result: [String] = []
        var cur = ""
        var inQuotes = false
        let chars = Array(line)
        var i = 0
        while i < chars.count {
            let ch = chars[i]
            if inQuotes {
                if ch == "\"" {
                    if i + 1 < chars.count && chars[i + 1] == "\"" {
                        cur.append("\"")
                        i += 1
                    } else {
                        inQuotes = false
                    }
                } else {
                    cur.append(ch)
                }
            } else if ch == "\"" {
                inQuotes = true
            } else if ch == delimiter {
                result.append(cur.trimmingCharacters(in: .whitespaces))
                cur = ""
            } else {
                cur.append(ch)
            }
            i += 1
        }
        result.append(cur.trimmingCharacters(in: .whitespaces))
        return result
    }

    private static func detectDelimiter(lines: [String]) -> String {
        let sample = lines.prefix(5).joined(separator: "\n")
        for d in ["\t", "|", "；", ";", ",", "——", "="] where sample.contains(d) {
            return d
        }
        return ","
    }

    private static func detectLineDelimiter(line: String, fallback: String) -> String {
        if line.contains(fallback) { return fallback }
        for d in ["\t", "|", "；", ";", ",", "——", "="] where line.contains(d) {
            return d
        }
        return fallback
    }

    private static func detectKindAuto(english: String, explicit: String?) -> ImportEntryKind {
        let t = (explicit ?? "").trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        if ["word", "vocab", "vocabulary", "单词", "词汇", "词"].contains(t) { return .vocab }
        if ["phrase", "sentence", "expression", "短语", "句子", "口语", "表达"].contains(t) { return .phrase }
        let trimmed = english.trimmingCharacters(in: .whitespacesAndNewlines)
        let wordCount = trimmed.split(whereSeparator: \.isWhitespace).count
        if wordCount >= 2 || trimmed.hasSuffix(".") || trimmed.hasSuffix("?") || trimmed.hasSuffix("!") {
            return .phrase
        }
        return .vocab
    }

    private static func looksLikeHeaderRow(_ cols: [String]) -> Bool {
        let joined = cols.map { $0.trimmingCharacters(in: .whitespaces).lowercased() }.joined(separator: "|")
        let hasEnglishHeader = joined.contains("word") || joined.contains("en") || joined.contains("english") || joined.contains("英文") || joined.contains("单词") || joined.contains("短语")
        let hasChineseHeader = joined.contains("meaning") || joined.contains("zh") || joined.contains("chinese") || joined.contains("中文") || joined.contains("释义") || joined.contains("翻译")
        return hasEnglishHeader && hasChineseHeader
    }

    private static func stableHash(_ text: String) -> String {
        var hash: UInt64 = 14695981039346656037
        for byte in text.utf8 {
            hash ^= UInt64(byte)
            hash &*= 1099511628211
        }
        return String(hash, radix: 36)
    }
}
