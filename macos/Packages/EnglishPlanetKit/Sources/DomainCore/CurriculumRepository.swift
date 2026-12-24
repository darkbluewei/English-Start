import Foundation

public enum CurriculumLoadError: Error, Sendable {
    case missingResource(String)
}

public actor CurriculumRepository {
    private var cached: CurriculumBundle?

    public init() {}

    public func loadBundle() throws -> CurriculumBundle {
        if let cached {
            return cached
        }
        let decoder = JSONDecoder()

        let manifest: CurriculumManifest = try decodeResource("manifest", decoder: decoder)
        let alphabet: [AlphabetItem] = try decodeResource("alphabet", decoder: decoder)
        let phonics: [PhonicsRule] = try decodeResource("phonics", decoder: decoder)
        let vocab: [VocabItem] = try decodeResource("vocab", decoder: decoder)
        let phrases: [PhraseItem] = try decodeResource("phrases", decoder: decoder)
        let grammar: [GrammarTopicItem] = try decodeResource("grammar", decoder: decoder)
        let speeches: [FamousSpeechDTO] = try decodeResource("speeches", decoder: decoder)
        let scenarios: [ScenarioItem] = try decodeResource("scenarios", decoder: decoder)
        let naturalSpeech: [NaturalSpeechItem] = try decodeResource("natural_speech", decoder: decoder)
        let slang: [SlangItem] = try decodeResource("slang", decoder: decoder)

        let bundle = CurriculumBundle(
            manifest: manifest,
            alphabet: alphabet,
            phonics: phonics,
            vocab: vocab,
            phrases: phrases,
            grammar: grammar,
            speeches: speeches,
            scenarios: scenarios,
            naturalSpeech: naturalSpeech,
            slang: slang
        )
        cached = bundle
        return bundle
    }

    private func decodeResource<T: Decodable>(_ name: String, decoder: JSONDecoder) throws -> T {
        guard let url = Bundle.module.url(forResource: name, withExtension: "json", subdirectory: "Curriculum")
            ?? Bundle.module.url(forResource: name, withExtension: "json") else {
            throw CurriculumLoadError.missingResource("\(name).json")
        }
        let data = try Data(contentsOf: url)
        return try decoder.decode(T.self, from: data)
    }
}
