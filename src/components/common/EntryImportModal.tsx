import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  MessageSquare,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { PHRASE_CATEGORIES, PHRASES_DATA } from '../../data/phrasesData';
import { VOCAB_THEMES, VOCAB_WORDS } from '../../data/vocabData';
import { PhraseCategory, PhraseItem, VocabTheme, VocabWord } from '../../types';
import {
  buildCustomPhraseItem,
  buildCustomVocabWord,
  exportCustomEntriesCsv,
  exportCustomEntriesJson,
  getCsvTemplateContent,
  getJsonTemplateContent,
  getSampleImportText,
  ImportEntryKind,
  ImportMode,
  parseImportedEntries,
} from '../../utils/customEntries';
import { playClickSound, playCorrectSound } from '../../utils/soundEffects';
import { getTodayStr } from '../../utils/storage';
import { AudioControls } from './AudioButton';
import { RippleButton } from './FeedbackEffects';

interface EntryImportModalProps {
  visible: boolean;
  initialTab?: 'single' | 'batch' | 'manage';
  initialKind?: ImportEntryKind;
  customVocabWords: VocabWord[];
  customPhrases: PhraseItem[];
  soundEnabled: boolean;
  onClose: () => void;
  onImportEntries: (vocab: VocabWord[], phrases: PhraseItem[]) => void;
  onDeleteCustomVocab: (id: string) => void;
  onDeleteCustomPhrase: (id: string) => void;
  onClearAllCustom: () => void;
}

type ModalTab = 'single' | 'batch' | 'manage';

function triggerDownload(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export const EntryImportModal: React.FC<EntryImportModalProps> = ({
  visible,
  initialTab = 'batch',
  initialKind = 'vocab',
  customVocabWords,
  customPhrases,
  soundEnabled,
  onClose,
  onImportEntries,
  onDeleteCustomVocab,
  onDeleteCustomPhrase,
  onClearAllCustom,
}) => {
  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [singleKind, setSingleKind] = useState<ImportEntryKind>(initialKind);

  // Single vocab state
  const [wordEn, setWordEn] = useState('');
  const [wordZh, setWordZh] = useState('');
  const [wordIpa, setWordIpa] = useState('');
  const [wordPos, setWordPos] = useState('n./v.');
  const [wordTheme, setWordTheme] = useState<VocabTheme>('工作与学习');
  const [wordExample, setWordExample] = useState('');
  const [wordExampleZh, setWordExampleZh] = useState('');

  // Single phrase state
  const [phraseEn, setPhraseEn] = useState('');
  const [phraseZh, setPhraseZh] = useState('');
  const [phraseIpa, setPhraseIpa] = useState('');
  const [phraseCategory, setPhraseCategory] = useState<PhraseCategory>('工作');
  const [phraseScene, setPhraseScene] = useState('');
  const [phraseRegister, setPhraseRegister] = useState<'通用' | '正式' | '中性' | '随意'>('通用');
  const [phraseTip, setPhraseTip] = useState('');

  // Batch import state
  const [importMode, setImportMode] = useState<ImportMode>('auto');
  const [rawText, setRawText] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Manage state
  const [manageFilter, setManageFilter] = useState<'all' | 'vocab' | 'phrase'>('all');
  const [manageQuery, setManageQuery] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Status banner
  const [statusNotice, setStatusNotice] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (visible) {
      setTab(initialTab);
      setSingleKind(initialKind);
      setConfirmClearAll(false);
    }
  }, [visible, initialTab, initialKind]);

  const parsedResult = useMemo(
    () => parseImportedEntries(rawText, importMode, customVocabWords, customPhrases),
    [rawText, importMode, customVocabWords, customPhrases]
  );

  const readyVocab = useMemo(
    () =>
      parsedResult.candidates
        .filter((c) => !c.duplicate && c.kind === 'vocab' && c.vocab)
        .map((c) => c.vocab!),
    [parsedResult]
  );
  const readyPhrases = useMemo(
    () =>
      parsedResult.candidates
        .filter((c) => !c.duplicate && c.kind === 'phrase' && c.phrase)
        .map((c) => c.phrase!),
    [parsedResult]
  );
  const dupCount = useMemo(
    () => parsedResult.candidates.filter((c) => c.duplicate).length,
    [parsedResult]
  );

  const filteredManagedVocab = useMemo(() => {
    if (manageFilter === 'phrase') return [];
    const q = manageQuery.trim().toLowerCase();
    return customVocabWords.filter(
      (w) =>
        !q ||
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.theme.toLowerCase().includes(q)
    );
  }, [customVocabWords, manageFilter, manageQuery]);

  const filteredManagedPhrases = useMemo(() => {
    if (manageFilter === 'vocab') return [];
    const q = manageQuery.trim().toLowerCase();
    return customPhrases.filter(
      (p) =>
        !q ||
        p.en.toLowerCase().includes(q) ||
        p.zh.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [customPhrases, manageFilter, manageQuery]);

  if (!visible) return null;

  const totalCustomCount = customVocabWords.length + customPhrases.length;

  const showTempNotice = (ok: boolean, msg: string) => {
    setStatusNotice({ ok, msg });
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev?.msg === msg ? null : prev));
    }, 4500);
  };

  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (singleKind === 'vocab') {
      const en = wordEn.trim();
      const zh = wordZh.trim();
      if (!en || !zh) {
        showTempNotice(false, '请填写英文单词和中文释义。');
        return;
      }
      const exists = [...VOCAB_WORDS, ...customVocabWords].some(
        (w) => w.word.trim().toLowerCase() === en.toLowerCase()
      );
      if (exists) {
        showTempNotice(false, `单词 “${en}” 已在词库中，无需重复添加。`);
        return;
      }
      const created = buildCustomVocabWord({
        word: en,
        meaning: zh,
        ipa: wordIpa,
        pos: wordPos,
        theme: wordTheme,
        example: wordExample,
        exampleZh: wordExampleZh,
      });
      onImportEntries([created], []);
      playCorrectSound(soundEnabled);
      setWordEn('');
      setWordZh('');
      setWordIpa('');
      setWordExample('');
      setWordExampleZh('');
      showTempNotice(true, `已添加单词「${created.word}」，可在学单词、复习、搜索与游戏中直接使用！`);
    } else {
      const en = phraseEn.trim();
      const zh = phraseZh.trim();
      if (!en || !zh) {
        showTempNotice(false, '请填写英文短语和中文翻译。');
        return;
      }
      const exists = [...PHRASES_DATA, ...customPhrases].some(
        (p) => p.en.trim().toLowerCase() === en.toLowerCase()
      );
      if (exists) {
        showTempNotice(false, `短语 “${en}” 已在短语库中，无需重复添加。`);
        return;
      }
      const created = buildCustomPhraseItem({
        en,
        zh,
        ipa: phraseIpa,
        category: phraseCategory,
        scene: phraseScene,
        register: phraseRegister,
        mistakeTip: phraseTip,
      });
      onImportEntries([], [created]);
      playCorrectSound(soundEnabled);
      setPhraseEn('');
      setPhraseZh('');
      setPhraseIpa('');
      setPhraseScene('');
      setPhraseTip('');
      showTempNotice(true, `已添加短语「${created.en}」，可在学短语、复习与搜索中直接使用！`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showTempNotice(false, '文件超过 2MB，请拆分后分批导入。');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      setRawText(text);
      playClickSound(soundEnabled);
      showTempNotice(true, `已读取文件「${file.name}」，请核对下方预览后点击确认导入。`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleConfirmBatchImport = () => {
    if (readyVocab.length === 0 && readyPhrases.length === 0) {
      showTempNotice(false, '没有可新增的词条（可能全部为空或与现有词库重复）。');
      return;
    }
    onImportEntries(readyVocab, readyPhrases);
    playCorrectSound(soundEnabled);
    const summaryMsg = `成功导入 ${readyVocab.length} 个单词、${readyPhrases.length} 条短语！已自动接入词库、复习、搜索与单词游戏。`;
    setRawText('');
    showTempNotice(true, summaryMsg);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="词条导入与自定义词库管理"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-950/50">
          <div>
            <p className="text-[11px] font-bold text-blue-700 dark:text-blue-400">
              免编程扩充词库 · 永久保存在本机
            </p>
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              词条导入中心（单词 + 短语）
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-5 sm:px-6 pt-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'batch' as const, label: '批量粘贴 / 文件导入', icon: FileSpreadsheet },
              { id: 'single' as const, label: '单条快速录入', icon: Plus },
              { id: 'manage' as const, label: `已导入词条 (${totalCustomCount})`, icon: Layers },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playClickSound(soundEnabled);
                    setTab(t.id);
                    setConfirmClearAll(false);
                  }}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    tab === t.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            导入后自动同步到「学单词、学短语、复习、搜索、游戏」
          </span>
        </div>

        {/* Notice */}
        {statusNotice && (
          <div
            className={`mx-5 sm:mx-6 mt-3 px-4 py-2.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
              statusNotice.ok
                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            {statusNotice.ok ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusNotice.msg}</span>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* TAB 1: BATCH IMPORT */}
          {tab === 'batch' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                <p className="font-bold text-blue-900 dark:text-blue-200">
                  支持 Excel 复制粘贴、CSV / TXT / JSON 文件一键导入：
                </p>
                <p className="leading-relaxed">
                  最简格式每行一条：
                  <code className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 mx-1 font-mono text-[11px]">
                    nozzle, 喷嘴
                  </code>
                  或用竖线 / Tab 分隔：
                  <code className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 mx-1 font-mono text-[11px]">
                    Check the ink level. | 检查墨水液位。 | 工作
                  </code>
                  ；也可下载下方标准模板填好整批导入。
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
                    识别方式：
                  </span>
                  {(
                    [
                      { id: 'auto', label: '自动区分单词/短语' },
                      { id: 'vocab', label: '全部导入为单词' },
                      { id: 'phrase', label: '全部导入为短语' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setImportMode(m.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        importMode === m.id
                          ? 'bg-slate-900 dark:bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.tsv,.txt,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" /> 上传 CSV / TXT / JSON
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        '词条导入模板.csv',
                        getCsvTemplateContent(),
                        'text/csv;charset=utf-8'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV 模板
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerDownload(
                        '词条导入模板.json',
                        getJsonTemplateContent(),
                        'application/json;charset=utf-8'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" /> JSON 模板
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound(soundEnabled);
                      setRawText(getSampleImportText());
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> 填入示例
                  </button>
                </div>
              </div>

              <textarea
                value={rawText}
                onChange={(e) => setRawText(e.target.value)}
                rows={6}
                placeholder={`请粘贴词条（每行一条）或上传文件，例如：\nnozzle, 喷嘴, /ˈnɑːzl/, 工作与学习, Clean the nozzle first., 先清洗喷嘴。\nPlease check the ink pressure. | 请检查墨水压力。 | 工作`}
                className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3.5 text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
              />

              {/* Live Preview */}
              {rawText.trim() && (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">解析预览：</span>
                      <span className="px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                        可新增单词 {readyVocab.length} 个
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-orange-100 dark:bg-orange-950 text-orange-800 dark:text-orange-300 font-bold">
                        可新增短语 {readyPhrases.length} 条
                      </span>
                      {dupCount > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold">
                          跳过重复 {dupCount} 条
                        </span>
                      )}
                      {parsedResult.skippedRows.length > 0 && (
                        <span className="px-2 py-0.5 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-semibold">
                          格式不完整 {parsedResult.skippedRows.length} 行
                        </span>
                      )}
                    </div>

                    <RippleButton
                      type="button"
                      disabled={readyVocab.length === 0 && readyPhrases.length === 0}
                      onClick={handleConfirmBatchImport}
                      className="min-h-[38px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                    >
                      确认导入 {readyVocab.length + readyPhrases.length} 条到词库
                    </RippleButton>
                  </div>

                  {parsedResult.candidates.length > 0 && (
                    <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                      {parsedResult.candidates.slice(0, 60).map((cand) => (
                        <div
                          key={`${cand.rowNumber}-${cand.english}`}
                          className={`px-3 py-2 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                            cand.duplicate
                              ? 'bg-slate-100/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700 opacity-65'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                                cand.kind === 'vocab'
                                  ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-orange-50 dark:bg-orange-950 text-orange-700 dark:text-orange-300'
                              }`}
                            >
                              {cand.kind === 'vocab' ? '单词' : '短语'}
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white truncate">
                              {cand.english}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400 truncate">
                              {cand.chinese}
                            </span>
                          </div>
                          {cand.duplicate ? (
                            <span className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold shrink-0">
                              {cand.duplicateReason}
                            </span>
                          ) : (
                            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold shrink-0">
                              准备导入
                            </span>
                          )}
                        </div>
                      ))}
                      {parsedResult.candidates.length > 60 && (
                        <p className="text-[11px] text-slate-500 text-center py-1">
                          仅展示前 60 条预览，点击确认将导入全部 {readyVocab.length + readyPhrases.length} 条有效词条。
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SINGLE QUICK ADD */}
          {tab === 'single' && (
            <form onSubmit={handleSingleSubmit} className="space-y-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSingleKind('vocab')}
                  className={`flex-1 min-h-[42px] rounded-2xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    singleKind === 'vocab'
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <BookOpen className="w-4 h-4" /> 添加单词（进入学单词/拼写/翻牌）
                </button>
                <button
                  type="button"
                  onClick={() => setSingleKind('phrase')}
                  className={`flex-1 min-h-[42px] rounded-2xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                    singleKind === 'phrase'
                      ? 'bg-orange-600 border-orange-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" /> 添加短语（进入学短语/情景选答）
                </button>
              </div>

              {singleKind === 'vocab' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      英文单词 *
                    </label>
                    <input
                      type="text"
                      value={wordEn}
                      onChange={(e) => setWordEn(e.target.value)}
                      placeholder="例如：nozzle"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      中文释义 *
                    </label>
                    <input
                      type="text"
                      value={wordZh}
                      onChange={(e) => setWordZh(e.target.value)}
                      placeholder="例如：喷嘴"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      音标（可选）
                    </label>
                    <input
                      type="text"
                      value={wordIpa}
                      onChange={(e) => setWordIpa(e.target.value)}
                      placeholder="例如：/ˈnɑːzl/"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        词性
                      </label>
                      <input
                        type="text"
                        value={wordPos}
                        onChange={(e) => setWordPos(e.target.value)}
                        placeholder="n. / v."
                        className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        归属主题
                      </label>
                      <select
                        value={wordTheme}
                        onChange={(e) => setWordTheme(e.target.value as VocabTheme)}
                        className="w-full min-h-[40px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                      >
                        {VOCAB_THEMES.map((t) => (
                          <option key={t.theme} value={t.theme}>
                            {t.emoji} {t.theme}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      例句（可选）
                    </label>
                    <input
                      type="text"
                      value={wordExample}
                      onChange={(e) => setWordExample(e.target.value)}
                      placeholder="例如：Please clean the nozzle first."
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      例句中文（可选）
                    </label>
                    <input
                      type="text"
                      value={wordExampleZh}
                      onChange={(e) => setWordExampleZh(e.target.value)}
                      placeholder="例如：请先清洗喷嘴。"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      英文短语 / 口语句子 *
                    </label>
                    <input
                      type="text"
                      value={phraseEn}
                      onChange={(e) => setPhraseEn(e.target.value)}
                      placeholder="例如：Please check the ink level before printing."
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      中文意思 *
                    </label>
                    <input
                      type="text"
                      value={phraseZh}
                      onChange={(e) => setPhraseZh(e.target.value)}
                      placeholder="例如：打印前请先检查墨水液位。"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      场景分类
                    </label>
                    <select
                      value={phraseCategory}
                      onChange={(e) => setPhraseCategory(e.target.value as PhraseCategory)}
                      className="w-full min-h-[40px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      {PHRASE_CATEGORIES.map((c) => (
                        <option key={c.category} value={c.category}>
                          {c.emoji} {c.category}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      语体风格
                    </label>
                    <select
                      value={phraseRegister}
                      onChange={(e) =>
                        setPhraseRegister(e.target.value as '通用' | '正式' | '中性' | '随意')
                      }
                      className="w-full min-h-[40px] px-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    >
                      <option value="通用">通用</option>
                      <option value="正式">正式</option>
                      <option value="中性">中性</option>
                      <option value="随意">随意</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      使用场景（可选）
                    </label>
                    <input
                      type="text"
                      value={phraseScene}
                      onChange={(e) => setPhraseScene(e.target.value)}
                      placeholder="例如：海外客户现场调试培训"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      音标或备注（可选）
                    </label>
                    <input
                      type="text"
                      value={phraseIpa}
                      onChange={(e) => setPhraseIpa(e.target.value)}
                      placeholder="音标 / 备忘"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      用法提醒（可选）
                    </label>
                    <input
                      type="text"
                      value={phraseTip}
                      onChange={(e) => setPhraseTip(e.target.value)}
                      placeholder="例如：和现场工程师对接时可指着机器屏幕说"
                      className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                {(singleKind === 'vocab' ? wordEn.trim() : phraseEn.trim()) ? (
                  <AudioControls
                    text={singleKind === 'vocab' ? wordEn.trim() : phraseEn.trim()}
                    soundEnabled={soundEnabled}
                    compact
                  />
                ) : (
                  <span className="text-xs text-slate-400">输入英文后可直接试听发音</span>
                )}

                <RippleButton
                  type="submit"
                  className="min-h-[42px] px-5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> 添加到词库
                </RippleButton>
              </div>
            </form>
          )}

          {/* TAB 3: MANAGE IMPORTED ENTRIES */}
          {tab === 'manage' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: `全部 (${totalCustomCount})` },
                      { id: 'vocab', label: `单词 (${customVocabWords.length})` },
                      { id: 'phrase', label: `短语 (${customPhrases.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setManageFilter(f.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        manageFilter === f.id
                          ? 'bg-slate-900 dark:bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={manageQuery}
                      onChange={(e) => setManageQuery(e.target.value)}
                      placeholder="筛选已导入词条..."
                      className="min-h-[34px] pl-8 pr-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  {totalCustomCount > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          triggerDownload(
                            `自定义词库-${getTodayStr()}.csv`,
                            exportCustomEntriesCsv(customVocabWords, customPhrases),
                            'text/csv;charset=utf-8'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> 导出 CSV
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          triggerDownload(
                            `自定义词库-${getTodayStr()}.json`,
                            exportCustomEntriesJson(customVocabWords, customPhrases),
                            'application/json;charset=utf-8'
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> 导出 JSON
                      </button>
                    </>
                  )}
                </div>
              </div>

              {totalCustomCount === 0 ? (
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-8 text-center space-y-2">
                  <p className="text-3xl">📥</p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    还没有导入自定义单词或短语
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    切换到上方「批量粘贴 / 文件导入」或「单条快速录入」，无需修改代码即可随时扩充你的专属词库。
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredManagedVocab.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold">
                            单词 · {w.theme}
                          </span>
                          <span className="text-slate-400">{w.ipa}</span>
                        </div>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {w.word}{' '}
                          <span className="font-normal text-slate-600 dark:text-slate-300 ml-1">
                            — {w.meaning}
                          </span>
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          例句：{w.example}（{w.exampleZh}）
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <AudioControls text={w.word} soundEnabled={soundEnabled} compact />
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            onDeleteCustomVocab(w.id);
                          }}
                          aria-label={`删除单词 ${w.word}`}
                          className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredManagedPhrases.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 font-bold">
                            短语 · {p.category}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">{p.scene}</span>
                        </div>
                        <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                          {p.en}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{p.zh}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <AudioControls text={p.en} soundEnabled={soundEnabled} compact />
                        <button
                          type="button"
                          onClick={() => {
                            playClickSound(soundEnabled);
                            onDeleteCustomPhrase(p.id);
                          }}
                          aria-label={`删除短语 ${p.en}`}
                          className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
                    {!confirmClearAll ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(true)}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        清空全部已导入词条
                      </button>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-rose-700 dark:text-rose-300 font-semibold">
                          确定删除全部 {totalCustomCount} 条自定义词条？（不影响内置词库）
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onClearAllCustom();
                            setConfirmClearAll(false);
                            showTempNotice(true, '已清空全部自定义导入词条。');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
                        >
                          确认清空
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(false)}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
                        >
                          取消
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
