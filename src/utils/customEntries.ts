import { PHRASES_DATA, PHRASE_CATEGORIES } from '../data/phrasesData';
import { enrichPhrase } from '../data/phraseEnrichment';
import { VOCAB_THEMES, VOCAB_WORDS } from '../data/vocabData';
import { enrichVocabWord } from '../data/vocabEnrichment';
import { PhraseCategory, PhraseItem, VocabTheme, VocabWord } from '../types';

export type ImportEntryKind = 'vocab' | 'phrase';
export type ImportMode = 'auto' | 'vocab' | 'phrase';

export interface CustomVocabDraft {
  word: string;
  meaning: string;
  ipa?: string;
  pos?: string;
  theme?: string;
  cefr?: 'A1' | 'A2';
  emoji?: string;
  example?: string;
  exampleZh?: string;
  collocation?: string;
  confusableTip?: string;
  freqTier?: 'Core' | 'High' | 'Medium';
}

export interface CustomPhraseDraft {
  en: string;
  zh: string;
  ipa?: string;
  category?: string;
  theme?: string;
  scene?: string;
  register?: '正式' | '中性' | '随意' | '通用';
  mistakeTip?: string;
  speakerA?: string;
  speakerAZh?: string;
  speakerB?: string;
  speakerBZh?: string;
}

export interface ParsedImportCandidate {
  rowNumber: number;
  kind: ImportEntryKind;
  english: string;
  chinese: string;
  duplicate: boolean;
  duplicateReason?: string;
  vocab?: VocabWord;
  phrase?: PhraseItem;
}

export interface ParseImportResult {
  candidates: ParsedImportCandidate[];
  skippedRows: { rowNumber: number; raw: string; reason: string }[];
  formatDetected: 'json' | 'delimited';
}

const VALID_VOCAB_THEME_SET = new Set<string>(VOCAB_THEMES.map((t) => t.theme));
const VALID_PHRASE_CAT_SET = new Set<string>(PHRASE_CATEGORIES.map((c) => c.category));

function normalizeVocabTheme(input?: string): VocabTheme {
  const trimmed = (input || '').trim();
  if (VALID_VOCAB_THEME_SET.has(trimmed)) return trimmed as VocabTheme;
  if (trimmed.includes('餐饮') || trimmed.includes('食')) return '食物与点餐';
  if (trimmed.includes('买') || trimmed.includes('购')) return '购物与价格';
  if (trimmed.includes('车') || trimmed.includes('路') || trimmed.includes('交通')) return '交通与问路';
  if (trimmed.includes('旅') || trimmed.includes('酒')) return '旅行与酒店';
  if (trimmed.includes('工') || trimmed.includes('职') || trimmed.includes('设备') || trimmed.includes('喷码')) return '工作与学习';
  if (trimmed.includes('医') || trimmed.includes('病')) return '看病与紧急情况';
  if (trimmed.includes('打招呼') || trimmed.includes('问候')) return '打招呼与告别';
  if (trimmed.includes('情绪') || trimmed.includes('情')) return '情绪与感受';
  if (trimmed.includes('家')) return '家庭与朋友';
  return '工作与学习';
}

function normalizePhraseCategory(input?: string): PhraseCategory {
  const trimmed = (input || '').trim();
  if (VALID_PHRASE_CAT_SET.has(trimmed)) return trimmed as PhraseCategory;
  if (trimmed.includes('餐') || trimmed.includes('吃') || trimmed.includes('食')) return '餐饮';
  if (trimmed.includes('购') || trimmed.includes('买')) return '购物';
  if (trimmed.includes('交') || trimmed.includes('路') || trimmed.includes('车')) return '交通';
  if (trimmed.includes('旅') || trimmed.includes('酒') || trimmed.includes('出差')) return '旅行';
  if (trimmed.includes('工') || trimmed.includes('职') || trimmed.includes('设备') || trimmed.includes('培训')) return '工作';
  if (trimmed.includes('学')) return '学习';
  if (trimmed.includes('情')) return '情感表达';
  return '日常交流';
}

function normalizeRegister(input?: string): '正式' | '中性' | '随意' | '通用' {
  const trimmed = (input || '').trim();
  if (trimmed === '正式' || trimmed === '中性' || trimmed === '随意' || trimmed === '通用') {
    return trimmed;
  }
  return '通用';
}

function generateCustomId(prefix: 'cv' | 'cp', seed: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hStr = (hash >>> 0).toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}_${Date.now().toString(36)}_${hStr}_${rand}`;
}

export function buildCustomVocabWord(draft: CustomVocabDraft, forcedId?: string): VocabWord {
  const word = draft.word.trim().slice(0, 80);
  const meaning = draft.meaning.trim().slice(0, 120);
  const theme = normalizeVocabTheme(draft.theme);
  const example =
    (draft.example || '').trim().slice(0, 220) || `We often use "${word}" in daily work and life.`;
  const exampleZh =
    (draft.exampleZh || '').trim().slice(0, 220) || `我们在日常工作和生活中常会用到“${meaning}”。`;
  const ipaRaw = (draft.ipa || '').trim().slice(0, 80);

  const raw: VocabWord = {
    id: forcedId || generateCustomId('cv', word.toLowerCase()),
    word,
    ipa: ipaRaw || '/自定义词条/',
    pos: (draft.pos || '').trim().slice(0, 20) || 'n./v.',
    meaning,
    theme,
    cefr: draft.cefr === 'A2' ? 'A2' : 'A1',
    emoji: (draft.emoji || '').trim().slice(0, 8) || '📝',
    example,
    exampleZh,
    collocation: (draft.collocation || '').trim().slice(0, 120) || `${word} (${meaning})`,
    confusableTip:
      (draft.confusableTip || '').trim().slice(0, 200) ||
      '自定义导入词汇，可点击播放标准发音并加入艾宾浩斯复习。',
    freqTier:
      draft.freqTier === 'Core' || draft.freqTier === 'Medium' ? draft.freqTier : 'High',
  };
  return enrichVocabWord(raw);
}

export function buildCustomPhraseItem(draft: CustomPhraseDraft, forcedId?: string): PhraseItem {
  const en = draft.en.trim().slice(0, 220);
  const zh = draft.zh.trim().slice(0, 200);
  const category = normalizePhraseCategory(draft.category);
  const scene = (draft.scene || '').trim().slice(0, 80) || `${category}实用场景`;
  const register = normalizeRegister(draft.register);
  const ipaRaw = (draft.ipa || '').trim().slice(0, 120);

  const raw: PhraseItem = {
    id: forcedId || generateCustomId('cp', en.toLowerCase()),
    en,
    ipa: ipaRaw || '/自定义短语/',
    zh,
    category,
    theme: draft.theme ? normalizeVocabTheme(draft.theme) : undefined,
    scene,
    register,
    alternatives: [en],
    dialogue: {
      speakerA: (draft.speakerA || '').trim().slice(0, 220) || en,
      speakerAZh: (draft.speakerAZh || '').trim().slice(0, 220) || zh,
      speakerB: (draft.speakerB || '').trim().slice(0, 220) || 'Got it, thank you!',
      speakerBZh: (draft.speakerBZh || '').trim().slice(0, 220) || '明白了，谢谢！',
    },
    mistakeTip:
      (draft.mistakeTip || '').trim().slice(0, 240) ||
      '这是你导入的自定义实用口语，可直接使用情景选答、词块排序与跟读练习。',
  };
  return enrichPhrase(raw);
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      result.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function detectDelimiter(lines: string[]): string {
  const sample = lines.slice(0, 5).join('\n');
  if (sample.includes('\t')) return '\t';
  if (sample.includes('|')) return '|';
  if (sample.includes('；')) return '；';
  if (sample.includes(';')) return ';';
  if (sample.includes(',')) return ',';
  if (sample.includes('——')) return '——';
  if (sample.includes('=')) return '=';
  return ',';
}

function detectLineDelimiter(line: string, fallback: string): string {
  if (line.includes(fallback)) return fallback;
  if (line.includes('\t')) return '\t';
  if (line.includes('|')) return '|';
  if (line.includes('；')) return '；';
  if (line.includes(';')) return ';';
  if (line.includes(',')) return ',';
  if (line.includes('——')) return '——';
  if (line.includes('=')) return '=';
  return fallback;
}

function detectKindAuto(english: string, explicitType?: string): ImportEntryKind {
  const t = (explicitType || '').trim().toLowerCase();
  if (['word', 'vocab', 'vocabulary', '单词', '词汇', '词'].includes(t)) return 'vocab';
  if (['phrase', 'sentence', 'expression', '短语', '句子', '口语', '表达'].includes(t)) {
    return 'phrase';
  }
  const trimmed = english.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  if (wordCount >= 2 || /[.?!]$/.test(trimmed)) return 'phrase';
  return 'vocab';
}

function looksLikeHeaderRow(cols: string[]): boolean {
  const joined = cols.map((c) => c.trim().toLowerCase()).join('|');
  return (
    /(^|\|)(type|kind|类型|词性|分类|word|en|english|英文|单词|短语)(\||$)/.test(joined) &&
    /(meaning|zh|chinese|中文|释义|翻译)/.test(joined)
  );
}

const HEADER_KEY_ALIASES: Record<string, string> = {
  type: 'type',
  kind: 'type',
  类型: 'type',
  类别: 'type',
  word: 'english',
  en: 'english',
  english: 'english',
  单词: 'english',
  英文: 'english',
  短语: 'english',
  词条: 'english',
  meaning: 'chinese',
  zh: 'chinese',
  chinese: 'chinese',
  中文: 'chinese',
  释义: 'chinese',
  翻译: 'chinese',
  中文释义: 'chinese',
  ipa: 'ipa',
  phonetic: 'ipa',
  音标: 'ipa',
  pos: 'pos',
  词性: 'pos',
  theme: 'categoryOrTheme',
  category: 'categoryOrTheme',
  主题: 'categoryOrTheme',
  分类: 'categoryOrTheme',
  场景分类: 'categoryOrTheme',
  scene: 'scene',
  场景: 'scene',
  使用场景: 'scene',
  example: 'example',
  例句: 'example',
  examplezh: 'exampleZh',
  example_zh: 'exampleZh',
  例句中文: 'exampleZh',
  例句翻译: 'exampleZh',
  collocation: 'collocation',
  搭配: 'collocation',
  常用搭配: 'collocation',
  tip: 'tip',
  mistaketip: 'tip',
  confusabletip: 'tip',
  note: 'tip',
  备注: 'tip',
  提示: 'tip',
  emoji: 'emoji',
  图标: 'emoji',
  register: 'register',
  语体: 'register',
};

export function parseImportedEntries(
  rawInput: string,
  mode: ImportMode,
  existingCustomVocab: VocabWord[] = [],
  existingCustomPhrases: PhraseItem[] = []
): ParseImportResult {
  const cleaned = rawInput.replace(/^\uFEFF/, '').trim();
  if (!cleaned) {
    return { candidates: [], skippedRows: [], formatDetected: 'delimited' };
  }

  const existingVocabSet = new Set(
    [...VOCAB_WORDS, ...existingCustomVocab].map((w) => w.word.trim().toLowerCase())
  );
  const existingPhraseSet = new Set(
    [...PHRASES_DATA, ...existingCustomPhrases].map((p) => p.en.trim().toLowerCase())
  );
  const seenBatchVocab = new Set<string>();
  const seenBatchPhrase = new Set<string>();

  const candidates: ParsedImportCandidate[] = [];
  const skippedRows: { rowNumber: number; raw: string; reason: string }[] = [];

  const pushEntry = (
    rowNumber: number,
    rawLabel: string,
    kind: ImportEntryKind,
    fields: {
      english: string;
      chinese: string;
      ipa?: string;
      pos?: string;
      categoryOrTheme?: string;
      scene?: string;
      example?: string;
      exampleZh?: string;
      collocation?: string;
      tip?: string;
      emoji?: string;
      register?: string;
    }
  ) => {
    const english = fields.english.trim();
    const chinese = fields.chinese.trim();
    if (!english || !chinese) {
      skippedRows.push({
        rowNumber,
        raw: rawLabel.slice(0, 80),
        reason: '缺少英文或中文释义',
      });
      return;
    }

    const norm = english.toLowerCase();
    if (kind === 'vocab') {
      const duplicate = existingVocabSet.has(norm) || seenBatchVocab.has(norm);
      const duplicateReason = existingVocabSet.has(norm)
        ? '词库中已存在该单词'
        : seenBatchVocab.has(norm)
        ? '本次导入文本内重复'
        : undefined;
      if (!duplicate) seenBatchVocab.add(norm);
      candidates.push({
        rowNumber,
        kind: 'vocab',
        english,
        chinese,
        duplicate,
        duplicateReason,
        vocab: buildCustomVocabWord({
          word: english,
          meaning: chinese,
          ipa: fields.ipa,
          pos: fields.pos,
          theme: fields.categoryOrTheme,
          example: fields.example,
          exampleZh: fields.exampleZh,
          collocation: fields.collocation,
          confusableTip: fields.tip,
          emoji: fields.emoji,
        }),
      });
    } else {
      const duplicate = existingPhraseSet.has(norm) || seenBatchPhrase.has(norm);
      const duplicateReason = existingPhraseSet.has(norm)
        ? '短语库中已存在该表达'
        : seenBatchPhrase.has(norm)
        ? '本次导入文本内重复'
        : undefined;
      if (!duplicate) seenBatchPhrase.add(norm);
      candidates.push({
        rowNumber,
        kind: 'phrase',
        english,
        chinese,
        duplicate,
        duplicateReason,
        phrase: buildCustomPhraseItem({
          en: english,
          zh: chinese,
          ipa: fields.ipa,
          category: fields.categoryOrTheme,
          theme: fields.categoryOrTheme,
          scene: fields.scene || fields.example,
          register: normalizeRegister(fields.register),
          mistakeTip: fields.tip || fields.exampleZh,
        }),
      });
    }
  };

  // 1. Try JSON if starts with { or [
  if (cleaned.startsWith('{') || cleaned.startsWith('[')) {
    try {
      const parsed = JSON.parse(cleaned) as unknown;
      let items: unknown[] = [];
      if (Array.isArray(parsed)) {
        items = parsed;
      } else if (parsed && typeof parsed === 'object') {
        const obj = parsed as Record<string, unknown>;
        const vocabArr = Array.isArray(obj.vocab)
          ? obj.vocab.map((x) => ({ ...(typeof x === 'object' && x ? x : {}), __forcedKind: 'vocab' }))
          : [];
        const customVocabArr = Array.isArray(obj.customVocabWords)
          ? obj.customVocabWords.map((x) => ({
              ...(typeof x === 'object' && x ? x : {}),
              __forcedKind: 'vocab',
            }))
          : [];
        const phraseArr = Array.isArray(obj.phrases)
          ? obj.phrases.map((x) => ({ ...(typeof x === 'object' && x ? x : {}), __forcedKind: 'phrase' }))
          : [];
        const customPhraseArr = Array.isArray(obj.customPhrases)
          ? obj.customPhrases.map((x) => ({
              ...(typeof x === 'object' && x ? x : {}),
              __forcedKind: 'phrase',
            }))
          : [];
        const entriesArr = Array.isArray(obj.entries) ? obj.entries : [];
        items = [...vocabArr, ...customVocabArr, ...phraseArr, ...customPhraseArr, ...entriesArr];
      }

      items.forEach((rawItem, idx) => {
        if (!rawItem || typeof rawItem !== 'object') {
          skippedRows.push({ rowNumber: idx + 1, raw: String(rawItem), reason: '无效 JSON 对象' });
          return;
        }
        const rec = rawItem as Record<string, unknown>;
        const english = String(rec.word ?? rec.en ?? rec.english ?? '').trim();
        const chinese = String(rec.meaning ?? rec.zh ?? rec.chinese ?? '').trim();
        const explicitType = String(
          rec.__forcedKind ?? rec.type ?? rec.kind ?? (rec.word && !rec.en ? 'vocab' : rec.en && !rec.word ? 'phrase' : '')
        );
        const kind: ImportEntryKind =
          mode === 'auto' ? detectKindAuto(english, explicitType) : mode;

        pushEntry(idx + 1, JSON.stringify(rec), kind, {
          english,
          chinese,
          ipa: typeof rec.ipa === 'string' ? rec.ipa : undefined,
          pos: typeof rec.pos === 'string' ? rec.pos : undefined,
          categoryOrTheme:
            typeof rec.category === 'string'
              ? rec.category
              : typeof rec.theme === 'string'
              ? rec.theme
              : undefined,
          scene: typeof rec.scene === 'string' ? rec.scene : undefined,
          example: typeof rec.example === 'string' ? rec.example : undefined,
          exampleZh: typeof rec.exampleZh === 'string' ? rec.exampleZh : undefined,
          collocation: typeof rec.collocation === 'string' ? rec.collocation : undefined,
          tip:
            typeof rec.confusableTip === 'string'
              ? rec.confusableTip
              : typeof rec.mistakeTip === 'string'
              ? rec.mistakeTip
              : typeof rec.note === 'string'
              ? rec.note
              : undefined,
          emoji: typeof rec.emoji === 'string' ? rec.emoji : undefined,
          register: typeof rec.register === 'string' ? rec.register : undefined,
        });
      });

      return { candidates, skippedRows, formatDetected: 'json' };
    } catch {
      // Fall through to line-based parser if invalid JSON
    }
  }

  // 2. Line-based CSV / TSV / Pipe / Custom delimited parser
  const rawLines = cleaned.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const delimiter = detectDelimiter(rawLines);
  let headerMap: string[] | null = null;

  rawLines.forEach((line, idx) => {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith('#') || trimmedLine.startsWith('//')) return;

    const lineDelim = headerMap ? delimiter : detectLineDelimiter(trimmedLine, delimiter);
    const cols =
      lineDelim === '——' || lineDelim === '='
        ? trimmedLine.split(lineDelim).map((s) => s.trim())
        : parseCsvLine(trimmedLine, lineDelim);

    if (idx === 0 && looksLikeHeaderRow(cols)) {
      headerMap = cols.map((col) => {
        const key = col.trim().toLowerCase().replace(/\s+/g, '');
        return HEADER_KEY_ALIASES[key] || HEADER_KEY_ALIASES[col.trim()] || '';
      });
      return;
    }

    if (headerMap) {
      const record: Record<string, string> = {};
      headerMap.forEach((fieldKey, cIdx) => {
        if (fieldKey && cols[cIdx] !== undefined) {
          record[fieldKey] = cols[cIdx];
        }
      });
      const english = record.english || '';
      const chinese = record.chinese || '';
      const kind: ImportEntryKind = mode === 'auto' ? detectKindAuto(english, record.type) : mode;
      pushEntry(idx + 1, trimmedLine, kind, {
        english,
        chinese,
        ipa: record.ipa,
        pos: record.pos,
        categoryOrTheme: record.categoryOrTheme,
        scene: record.scene,
        example: record.example,
        exampleZh: record.exampleZh,
        collocation: record.collocation,
        tip: record.tip,
        emoji: record.emoji,
        register: record.register,
      });
      return;
    }

    // Headerless format:
    // Support either:
    // [type, english, chinese, ipa?, categoryOrTheme?, example?, exampleZh?]
    // or:
    // [english, chinese, ipa?, categoryOrTheme?, example?, exampleZh?]
    const firstLower = (cols[0] || '').trim().toLowerCase();
    const hasLeadingType = [
      'word',
      'vocab',
      '单词',
      '词汇',
      'phrase',
      'sentence',
      '短语',
      '句子',
      '口语',
    ].includes(firstLower);

    const explicitType = hasLeadingType ? cols[0] : undefined;
    const offset = hasLeadingType ? 1 : 0;
    const english = cols[offset] || '';
    const chinese = cols[offset + 1] || '';
    const col3 = cols[offset + 2] || '';
    const col4 = cols[offset + 3] || '';
    const col5 = cols[offset + 4] || '';
    const col6 = cols[offset + 5] || '';

    // Heuristic: if col3 does not look like /ipa/ and col4 is empty, user might have written: English | 中文 | 分类
    let ipa = col3;
    let categoryOrTheme = col4;
    if (col3 && !col3.includes('/') && !col4) {
      ipa = '';
      categoryOrTheme = col3;
    }

    const kind: ImportEntryKind = mode === 'auto' ? detectKindAuto(english, explicitType) : mode;
    pushEntry(idx + 1, trimmedLine, kind, {
      english,
      chinese,
      ipa,
      categoryOrTheme,
      example: col5,
      exampleZh: col6,
    });
  });

  return { candidates, skippedRows, formatDetected: 'delimited' };
}

export function getSampleImportText(): string {
  return [
    '类型,英文,中文,音标,主题或分类,例句,例句中文',
    '单词,solenoid,电磁阀,/ˈsoʊlənɔɪd/,工作与学习,Check the ink solenoid valve before starting.,开机前请先检查供墨电磁阀。',
    '单词,purge,排墨清洗,/pɜːrdʒ/,工作与学习,Run a quick purge cycle to clear the ink line.,执行一次快速排墨清洗以疏通墨路。',
    '短语,Please keep the printhead clean after work.,下班后请保持喷头清洁。,/,工作,现场交接培训时提醒客户,',
    '短语,Could you press the green button to start?,请问能按一下绿色按钮开机吗？,/,工作,指导操作员开机调试,',
  ].join('\n');
}

export function getCsvTemplateContent(): string {
  return '\uFEFF' + getSampleImportText() + '\n';
}

export function getJsonTemplateContent(): string {
  return JSON.stringify(
    {
      vocab: [
        {
          word: 'solenoid',
          meaning: '电磁阀',
          ipa: '/ˈsoʊlənɔɪd/',
          pos: 'n.',
          theme: '工作与学习',
          example: 'Please check the solenoid valve first.',
          exampleZh: '请先检查电磁阀。',
        },
      ],
      phrases: [
        {
          en: 'Please press the stop button if you see an alarm.',
          zh: '如果看到报警提示，请按下停止按钮。',
          category: '工作',
          scene: '海外客户操作培训',
          register: '正式',
        },
      ],
    },
    null,
    2
  );
}

export function exportCustomEntriesCsv(vocab: VocabWord[], phrases: PhraseItem[]): string {
  const escapeCsv = (val: string) => {
    const str = (val || '').replace(/\r?\n/g, ' ');
    if (str.includes(',') || str.includes('"')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = '类型,英文,中文,音标,主题或分类,例句或场景,例句中文或提示';
  const rows: string[] = [header];
  vocab.forEach((w) => {
    rows.push(
      [
        '单词',
        escapeCsv(w.word),
        escapeCsv(w.meaning),
        escapeCsv(w.ipa),
        escapeCsv(w.theme),
        escapeCsv(w.example),
        escapeCsv(w.exampleZh),
      ].join(',')
    );
  });
  phrases.forEach((p) => {
    rows.push(
      [
        '短语',
        escapeCsv(p.en),
        escapeCsv(p.zh),
        escapeCsv(p.ipa),
        escapeCsv(p.category),
        escapeCsv(p.scene),
        escapeCsv(p.mistakeTip),
      ].join(',')
    );
  });
  return '\uFEFF' + rows.join('\n') + '\n';
}

export function exportCustomEntriesJson(vocab: VocabWord[], phrases: PhraseItem[]): string {
  return JSON.stringify(
    {
      app: 'English Start Planet - Custom Entries',
      exportedAt: new Date().toISOString(),
      vocab,
      phrases,
    },
    null,
    2
  );
}
