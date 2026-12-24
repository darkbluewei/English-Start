// Utilities for multi-variant answer grading (contractions, US/UK spellings, punctuation)
// and TTS-safe English text sanitization.

const CONTRACTION_PAIRS: [RegExp, string][] = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bthat's\b/g, 'that is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwhere's\b/g, 'where is'],
  [/\bwho's\b/g, 'who is'],
  [/\blet's\b/g, 'let us'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcan not\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bi'd\b/g, 'i would'],
  [/\bi'll\b/g, 'i will'],
  [/\byou'll\b/g, 'you will'],
  [/\bwe'll\b/g, 'we will'],
  [/\bi've\b/g, 'i have'],
];

const US_UK_SPELLING_EQUIV: Record<string, string[]> = {
  color: ['colour'],
  colour: ['color'],
  favorite: ['favourite'],
  favourite: ['favorite'],
  gray: ['grey'],
  grey: ['gray'],
  center: ['centre'],
  centre: ['center'],
  mom: ['mum'],
  mum: ['mom'],
  neighbor: ['neighbour'],
  neighbour: ['neighbor'],
  traveling: ['travelling'],
  travelling: ['traveling'],
  canceled: ['cancelled'],
  cancelled: ['canceled'],
  program: ['programme'],
  check: ['cheque'],
};

export function normalizeEnglishAnswer(raw: string): string {
  let s = raw
    .trim()
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ');

  for (const [pattern, expanded] of CONTRACTION_PAIRS) {
    s = s.replace(pattern, expanded);
  }

  // Strip trailing sentence punctuation and commas for flexible learner comparison
  s = s.replace(/[.!?,;:]+$/g, '').replace(/\s*,\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return s;
}

export function isAcceptedAnswer(
  input: string,
  expected: string,
  acceptedVariants?: string[]
): boolean {
  const normInput = normalizeEnglishAnswer(input);
  if (!normInput) return false;

  const candidates = [expected, ...(acceptedVariants || [])];
  for (const cand of candidates) {
    if (normalizeEnglishAnswer(cand) === normInput) {
      return true;
    }
  }

  // Single-word US/UK spelling tolerance
  if (!normInput.includes(' ')) {
    const equiv = US_UK_SPELLING_EQUIV[normInput];
    if (equiv) {
      for (const cand of candidates) {
        if (equiv.includes(normalizeEnglishAnswer(cand))) {
          return true;
        }
      }
    }
  }

  return false;
}

export function getPlayableEnglishText(text: string, audioSample?: string): string {
  const base = (audioSample && audioSample.trim()) || text || '';
  return base
    .replace(/\.\.\./g, ' ')
    .replace(/[↗↘]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
