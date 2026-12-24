import fs from 'node:fs';
import path from 'node:path';
import { ALPHABET_DATA } from '../src/data/alphabetData';
import { GRAMMAR_TOPICS } from '../src/data/grammarData';
import { NATURAL_SPEECH_ITEMS } from '../src/data/naturalSpeechData';
import { PHONICS_RULES } from '../src/data/phonicsData';
import { PHRASES_DATA } from '../src/data/phrasesData';
import { SPEAKING_SCENARIOS } from '../src/data/scenariosData';
import { SLANG_IDIOMS_DATA } from '../src/data/slangIdiomsData';
import { FAMOUS_SPEECHES_DATA } from '../src/data/speechesData';
import { VOCAB_WORDS } from '../src/data/vocabData';

const OUT_DIR = path.resolve(
  process.cwd(),
  'macos/Packages/EnglishPlanetKit/Sources/DomainCore/Resources/Curriculum'
);

fs.mkdirSync(OUT_DIR, { recursive: true });

function writeJson(filename: string, payload: unknown): number {
  const filePath = path.join(OUT_DIR, filename);
  const text = JSON.stringify(payload, null, 2) + '\n';
  fs.writeFileSync(filePath, text, 'utf8');
  return Buffer.byteLength(text, 'utf8');
}

const serializableGrammar = GRAMMAR_TOPICS.map((topic) => ({
  id: topic.id,
  title: topic.title,
  subtitle: topic.subtitle,
  oneLineZh: topic.oneLineZh,
  formula: topic.formula,
  blocks: topic.blocks,
  interactiveDemoPromptZh: topic.interactiveDemo.promptZh,
  interactiveDemoSlots: topic.interactiveDemo.slots,
  examples: topic.examples,
  mistake: topic.mistake,
  exercises: topic.exercises,
}));

const sizes: Record<string, number> = {
  'alphabet.json': writeJson('alphabet.json', ALPHABET_DATA),
  'phonics.json': writeJson('phonics.json', PHONICS_RULES),
  'vocab.json': writeJson('vocab.json', VOCAB_WORDS),
  'phrases.json': writeJson('phrases.json', PHRASES_DATA),
  'grammar.json': writeJson('grammar.json', serializableGrammar),
  'scenarios.json': writeJson('scenarios.json', SPEAKING_SCENARIOS),
  'speeches.json': writeJson('speeches.json', FAMOUS_SPEECHES_DATA),
  'slang.json': writeJson('slang.json', SLANG_IDIOMS_DATA),
  'natural_speech.json': writeJson('natural_speech.json', NATURAL_SPEECH_ITEMS),
};

const manifest = {
  schemaVersion: 1,
  exportedAt: new Date().toISOString(),
  counts: {
    alphabet: ALPHABET_DATA.length,
    phonics: PHONICS_RULES.length,
    vocab: VOCAB_WORDS.length,
    phrases: PHRASES_DATA.length,
    grammar: serializableGrammar.length,
    scenarios: SPEAKING_SCENARIOS.length,
    speeches: FAMOUS_SPEECHES_DATA.length,
    slang: SLANG_IDIOMS_DATA.length,
    naturalSpeech: NATURAL_SPEECH_ITEMS.length,
  },
  sizesBytes: sizes,
};

writeJson('manifest.json', manifest);
console.log(JSON.stringify(manifest, null, 2));
