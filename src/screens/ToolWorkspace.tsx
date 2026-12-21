import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ImagePlus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  EMAIL_CATEGORIES,
  EXAMPLE_PROMPTS,
  LANGUAGES,
  MESSAGE_CATEGORIES,
  MESSAGE_LENGTHS,
  PROFESSIONAL_SCENARIOS,
  RELATIONSHIP_CONTEXTS,
  SOCIAL_PLATFORMS,
  TONES,
  TOOLS,
} from '../constants';
import { messageApi } from '../lib/api';
import { buildPersonalizationPayload, createId } from '../lib/storage';
import type {
  EmailResponse,
  FavoriteItem,
  GeneratedOption,
  GrammarFixResponse,
  HistoryItem,
  MemoryNote,
  SmartReplyResponse,
  ToolId,
  TranslationResponse,
  UserPreferences,
  UserProfile,
} from '../types';
import { ToneSelector } from '../components/ToneSelector';
import { ResultCard } from '../components/ResultCard';
import { ErrorBanner, LoadingState } from '../components/FeedbackBanner';
import { GrammarDiffView } from '../components/GrammarDiffView';
import { ToolIcon } from '../components/ToolIcon';

interface ToolWorkspaceProps {
  toolId: ToolId;
  initialPrompt?: string;
  initialReusePayload?: Record<string, string>;
  preferences: UserPreferences;
  profile: UserProfile;
  memory: MemoryNote[];
  favorites: FavoriteItem[];
  onBack: () => void;
  onSaveHistory: (item: HistoryItem) => void;
  onToggleFavorite: (entry: Omit<FavoriteItem, 'id' | 'createdAt'>) => void;
  onNotify: (message: string) => void;
}

const TOOL_DEFAULT_FOLDER: Record<ToolId, string> = {
  'smart-reply': 'Replies',
  'message-generator': 'Personal',
  'tone-changer': 'Personal',
  'email-writer': 'Emails',
  'social-messages': 'Social',
  'grammar-fix': 'Work',
  'translation': 'Personal',
  'professional': 'Work',
};

export function ToolWorkspace({
  toolId,
  initialPrompt = '',
  initialReusePayload,
  preferences,
  profile,
  memory,
  favorites,
  onBack,
  onSaveHistory,
  onToggleFavorite,
  onNotify,
}: ToolWorkspaceProps) {
  const toolMeta = TOOLS.find((t) => t.id === toolId)!;

  // Shared inputs
  const [primaryInput, setPrimaryInput] = useState(initialPrompt);
  const [contextInput, setContextInput] = useState('');
  const [tone, setTone] = useState<string>(preferences.defaultTone || 'Friendly');
  const [language, setLanguage] = useState<string>(preferences.defaultLanguage || 'English');

  // Tool-specific inputs
  const [relationship, setRelationship] = useState<string>(RELATIONSHIP_CONTEXTS[3]);
  const [msgCategory, setMsgCategory] = useState<string>(MESSAGE_CATEGORIES[0]);
  const [msgLength, setMsgLength] = useState<string>(MESSAGE_LENGTHS[1]);
  const [emailCategory, setEmailCategory] = useState<string>(EMAIL_CATEGORIES[1]);
  const [emailRecipient, setEmailRecipient] = useState('');
  const [clarityMode, setClarityMode] = useState<string>('Balanced');
  const [sourceLanguage, setSourceLanguage] = useState<string>('Auto-detect');
  const [targetLanguage, setTargetLanguage] = useState<string>(
    preferences.defaultLanguage === 'Tamil' ? 'English' : 'Tamil'
  );
  const [socialPlatform, setSocialPlatform] = useState<string>(SOCIAL_PLATFORMS[0]);
  const [proScenario, setProScenario] = useState<string>(PROFESSIONAL_SCENARIOS[0]);
  const [proAudience, setProAudience] = useState('Manager / Stakeholder');

  // Screenshot state for Smart Reply
  const [screenshotConsent, setScreenshotConsent] = useState(false);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [screenshotBase64, setScreenshotBase64] = useState('');
  const [screenshotMime, setScreenshotMime] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generation state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [optionsResult, setOptionsResult] = useState<GeneratedOption[] | null>(null);
  const [smartReplyMeta, setSmartReplyMeta] = useState<Pick<SmartReplyResponse, 'detectedMessage' | 'contextSummary'> | null>(null);
  const [emailResult, setEmailResult] = useState<EmailResponse | null>(null);
  const [grammarResult, setGrammarResult] = useState<GrammarFixResponse | null>(null);
  const [translationResult, setTranslationResult] = useState<TranslationResponse | null>(null);
  const [lastSubmittedText, setLastSubmittedText] = useState('');

  // Reset form when tool or reuse payload changes
  useEffect(() => {
    setError(null);
    setOptionsResult(null);
    setSmartReplyMeta(null);
    setEmailResult(null);
    setGrammarResult(null);
    setTranslationResult(null);
    setPrimaryInput(initialReusePayload?.primaryInput ?? initialPrompt ?? '');
    setContextInput(initialReusePayload?.contextInput ?? '');
    if (initialReusePayload?.tone) setTone(initialReusePayload.tone);
    if (initialReusePayload?.language) setLanguage(initialReusePayload.language);
    if (initialReusePayload?.relationship) setRelationship(initialReusePayload.relationship);
    if (initialReusePayload?.msgCategory) setMsgCategory(initialReusePayload.msgCategory);
    if (initialReusePayload?.msgLength) setMsgLength(initialReusePayload.msgLength);
    if (initialReusePayload?.emailCategory) setEmailCategory(initialReusePayload.emailCategory);
    if (initialReusePayload?.emailRecipient) setEmailRecipient(initialReusePayload.emailRecipient);
    if (initialReusePayload?.sourceLanguage) setSourceLanguage(initialReusePayload.sourceLanguage);
    if (initialReusePayload?.targetLanguage) setTargetLanguage(initialReusePayload.targetLanguage);
    if (initialReusePayload?.socialPlatform) setSocialPlatform(initialReusePayload.socialPlatform);
    if (initialReusePayload?.proScenario) setProScenario(initialReusePayload.proScenario);
    if (initialReusePayload?.proAudience) setProAudience(initialReusePayload.proAudience);
    setScreenshotPreview(null);
    setScreenshotBase64('');
    setScreenshotMime('');
    setScreenshotConsent(false);
  }, [toolId, initialPrompt, initialReusePayload]);

  const handleFileSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setError('Please upload a PNG, JPEG, or WebP screenshot.');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Screenshot exceeds 8 MB. Please choose a smaller image.');
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      if (commaIdx > -1) {
        setScreenshotPreview(result);
        setScreenshotBase64(result.slice(commaIdx + 1));
        setScreenshotMime(file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearScreenshot = () => {
    setScreenshotPreview(null);
    setScreenshotBase64('');
    setScreenshotMime('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isTextFavorited = (text: string) =>
    favorites.some((fav) => fav.text.trim() === text.trim());

  const handleGenerate = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError(null);

    if (toolId === 'smart-reply') {
      if (!primaryInput.trim() && !screenshotBase64) {
        setError('Paste an incoming message or upload a conversation screenshot to generate replies.');
        return;
      }
      if (screenshotBase64 && !screenshotConsent) {
        setError('Please confirm permission before sending your screenshot for analysis.');
        return;
      }
    } else if (!primaryInput.trim()) {
      setError('Please enter your text or description before generating.');
      return;
    }

    setLoading(true);
    const prefsPayload = buildPersonalizationPayload(preferences, memory);
    const trimmedInput = primaryInput.trim();
    setLastSubmittedText(trimmedInput);

    try {
      if (toolId === 'smart-reply') {
        const res = await messageApi.smartReply({
          incomingMessage: trimmedInput,
          context: contextInput.trim(),
          relationship,
          tone,
          language,
          screenshotConsent,
          screenshotBase64: screenshotBase64 || undefined,
          screenshotMime: screenshotMime || undefined,
          preferences: prefsPayload,
        });
        setSmartReplyMeta({
          detectedMessage: res.detectedMessage,
          contextSummary: res.contextSummary,
        });
        setOptionsResult(res.replies);
        if (res.replies[0]) {
          onSaveHistory({
            id: createId('hist'),
            toolId,
            toolTitle: toolMeta.title,
            promptSummary: res.detectedMessage || trimmedInput || 'Screenshot reply',
            tone,
            language,
            primaryText: res.replies[0].text,
            allTexts: res.replies,
            createdAt: Date.now(),
            reusePayload: {
              primaryInput: trimmedInput || res.detectedMessage,
              contextInput,
              tone,
              language,
              relationship,
            },
          });
        }
      } else if (toolId === 'message-generator') {
        const res = await messageApi.generate({
          goal: trimmedInput,
          category: msgCategory,
          tone,
          length: msgLength,
          language,
          context: contextInput.trim(),
          preferences: prefsPayload,
        });
        setOptionsResult(res.versions);
        if (res.versions[0]) {
          onSaveHistory({
            id: createId('hist'),
            toolId,
            toolTitle: toolMeta.title,
            promptSummary: trimmedInput,
            tone,
            language,
            primaryText: res.versions[0].text,
            allTexts: res.versions,
            createdAt: Date.now(),
            reusePayload: {
              primaryInput: trimmedInput,
              contextInput,
              tone,
              language,
              msgCategory,
              msgLength,
            },
          });
        }
      } else if (toolId === 'tone-changer') {
        const res = await messageApi.toneChange({
          message: trimmedInput,
          tone,
          language,
          preferences: prefsPayload,
        });
        setOptionsResult(res.versions);
        if (res.versions[0]) {
          onSaveHistory({
            id: createId('hist'),
            toolId,
            toolTitle: toolMeta.title,
            promptSummary: trimmedInput,
            tone,
            language,
            primaryText: res.versions[0].text,
            allTexts: res.versions,
            createdAt: Date.now(),
            reusePayload: { primaryInput: trimmedInput, tone, language },
          });
        }
      } else if (toolId === 'email-writer') {
        const res = await messageApi.email({
          category: emailCategory,
          recipient: emailRecipient.trim(),
          keyPoints: trimmedInput,
          tone,
          language,
          senderName: profile.name.trim(),
          preferences: prefsPayload,
        });
        setEmailResult(res);
        const fullEmail = `${res.body}\n\n${res.closing}`;
        onSaveHistory({
          id: createId('hist'),
          toolId,
          toolTitle: toolMeta.title,
          promptSummary: `${emailCategory}: ${trimmedInput}`,
          tone,
          language,
          subject: res.subject,
          primaryText: fullEmail,
          allTexts: [
            { label: 'Full email', tone, text: fullEmail, note: res.subject },
            { label: 'Concise version', tone, text: res.shortBody, note: res.alternativeSubject },
          ],
          createdAt: Date.now(),
          reusePayload: {
            primaryInput: trimmedInput,
            emailCategory,
            emailRecipient,
            tone,
            language,
          },
        });
      } else if (toolId === 'grammar-fix') {
        const res = await messageApi.grammarFix({
          text: trimmedInput,
          clarityMode,
          language,
        });
        setGrammarResult(res);
        onSaveHistory({
          id: createId('hist'),
          toolId,
          toolTitle: toolMeta.title,
          promptSummary: trimmedInput,
          tone: clarityMode,
          language,
          primaryText: res.correctedText,
          allTexts: [
            {
              label: 'Corrected version',
              tone: clarityMode,
              text: res.correctedText,
              note: res.summary,
            },
          ],
          createdAt: Date.now(),
          reusePayload: { primaryInput: trimmedInput, language },
        });
      } else if (toolId === 'translation') {
        const res = await messageApi.translate({
          text: trimmedInput,
          sourceLanguage,
          targetLanguage,
          tone,
        });
        setTranslationResult(res);
        onSaveHistory({
          id: createId('hist'),
          toolId,
          toolTitle: toolMeta.title,
          promptSummary: `${res.detectedSource} to ${targetLanguage}`,
          tone,
          language: targetLanguage,
          primaryText: res.translatedText,
          allTexts: [
            {
              label: `${targetLanguage} translation`,
              tone,
              text: res.translatedText,
              note: res.toneNote,
            },
            {
              label: 'Alternative phrasing',
              tone,
              text: res.alternativeTranslation,
              note: 'Second natural option',
            },
          ],
          createdAt: Date.now(),
          reusePayload: {
            primaryInput: trimmedInput,
            sourceLanguage,
            targetLanguage,
            tone,
          },
        });
      } else if (toolId === 'social-messages') {
        const res = await messageApi.social({
          platform: socialPlatform,
          topic: trimmedInput,
          tone,
          language,
          preferences: prefsPayload,
        });
        setOptionsResult(res.versions);
        if (res.versions[0]) {
          onSaveHistory({
            id: createId('hist'),
            toolId,
            toolTitle: toolMeta.title,
            promptSummary: `${socialPlatform}: ${trimmedInput}`,
            tone,
            language,
            primaryText: res.versions[0].text,
            allTexts: res.versions,
            createdAt: Date.now(),
            reusePayload: {
              primaryInput: trimmedInput,
              socialPlatform,
              tone,
              language,
            },
          });
        }
      } else if (toolId === 'professional') {
        const res = await messageApi.professional({
          scenario: proScenario,
          details: trimmedInput,
          audience: proAudience.trim(),
          tone,
          language,
          preferences: prefsPayload,
        });
        setOptionsResult(res.versions);
        if (res.versions[0]) {
          onSaveHistory({
            id: createId('hist'),
            toolId,
            toolTitle: toolMeta.title,
            promptSummary: `${proScenario}: ${trimmedInput}`,
            tone,
            language,
            primaryText: res.versions[0].text,
            allTexts: res.versions,
            createdAt: Date.now(),
            reusePayload: {
              primaryInput: trimmedInput,
              proScenario,
              proAudience,
              tone,
              language,
            },
          });
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const starters = EXAMPLE_PROMPTS[toolId] || [];

  const handleSwapLanguages = () => {
    if (sourceLanguage === 'Auto-detect') {
      setSourceLanguage(targetLanguage);
      setTargetLanguage('English');
      return;
    }
    const prevSource = sourceLanguage;
    setSourceLanguage(targetLanguage);
    setTargetLanguage(prevSource);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[42px] min-w-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] hover:text-[var(--text-primary)] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            aria-label="Back to Home"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-1">
              <span>{toolMeta.category}</span>
              {preferences.personalizationEnabled && memory.length > 0 && toolId !== 'grammar-fix' && toolId !== 'translation' ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Using {memory.length} style note{memory.length === 1 ? '' : 's'}</span>
                </>
              ) : null}
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              {toolMeta.title}
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
              {toolMeta.description}
            </p>
          </div>
        </div>
      </div>

      {/* Main Responsive Split: Controls + Output */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleGenerate}
          className="xl:col-span-5 surface-card rounded-3xl p-5 md:p-6 space-y-5"
        >
          {/* Tool-specific selectors */}
          {toolId === 'smart-reply' ? (
            <ToneSelector
              label="Relationship context"
              options={RELATIONSHIP_CONTEXTS}
              value={relationship}
              onChange={setRelationship}
            />
          ) : null}

          {toolId === 'message-generator' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="msg-cat" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Message category
                </label>
                <select
                  id="msg-cat"
                  value={msgCategory}
                  onChange={(e) => setMsgCategory(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {MESSAGE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="msg-len" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Length
                </label>
                <select
                  id="msg-len"
                  value={msgLength}
                  onChange={(e) => setMsgLength(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {MESSAGE_LENGTHS.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          {toolId === 'email-writer' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="email-cat" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Email category
                </label>
                <select
                  id="email-cat"
                  value={emailCategory}
                  onChange={(e) => setEmailCategory(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {EMAIL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="email-recipient" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Recipient <span className="text-[var(--text-muted)] font-normal">(optional)</span>
                </label>
                <input
                  id="email-recipient"
                  type="text"
                  value={emailRecipient}
                  onChange={(e) => setEmailRecipient(e.target.value)}
                  placeholder="e.g., Hiring Manager, Maya"
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </div>
            </div>
          ) : null}

          {toolId === 'social-messages' ? (
            <div>
              <label htmlFor="social-platform" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                Platform or format
              </label>
              <select
                id="social-platform"
                value={socialPlatform}
                onChange={(e) => setSocialPlatform(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          ) : null}

          {toolId === 'professional' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="pro-scenario" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Scenario
                </label>
                <select
                  id="pro-scenario"
                  value={proScenario}
                  onChange={(e) => setProScenario(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {PROFESSIONAL_SCENARIOS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pro-audience" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  Audience
                </label>
                <input
                  id="pro-audience"
                  type="text"
                  value={proAudience}
                  onChange={(e) => setProAudience(e.target.value)}
                  placeholder="Manager, Client, Team..."
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>
          ) : null}

          {toolId === 'translation' ? (
            <div className="grid grid-cols-[1fr_auto_1fr] gap-2 items-end">
              <div>
                <label htmlFor="src-lang" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  From
                </label>
                <select
                  id="src-lang"
                  value={sourceLanguage}
                  onChange={(e) => setSourceLanguage(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                >
                  <option value="Auto-detect">Auto-detect</option>
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={handleSwapLanguages}
                className="min-h-[42px] min-w-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-tint-soft)] text-[var(--text-secondary)] flex items-center justify-center cursor-pointer"
                aria-label="Swap languages"
                title="Swap languages"
              >
                <ArrowLeftRight className="w-4 h-4" />
              </button>
              <div>
                <label htmlFor="dst-lang" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                  To
                </label>
                <select
                  id="dst-lang"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value)}
                  className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : null}

          {toolId === 'grammar-fix' ? (
            <ToneSelector
              label="Correction depth"
              options={['Strict', 'Balanced', 'Enhanced']}
              value={clarityMode}
              onChange={setClarityMode}
            />
          ) : null}

          {/* Primary Textarea */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="primary-input" className="text-sm font-medium text-[var(--text-primary)]">
                {toolId === 'smart-reply'
                  ? 'Incoming message'
                  : toolId === 'tone-changer'
                    ? 'Original message'
                    : toolId === 'grammar-fix'
                      ? 'Text to check'
                      : toolId === 'translation'
                        ? 'Text to translate'
                        : 'What do you want to communicate?'}
              </label>
              <span className="text-xs text-[var(--text-muted)] tabular-nums">
                {primaryInput.length} / 6000
              </span>
            </div>
            <textarea
              id="primary-input"
              value={primaryInput}
              onChange={(e) => setPrimaryInput(e.target.value)}
              maxLength={6000}
              rows={5}
              placeholder={toolMeta.placeholder}
              className="w-full rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-4 py-3 text-[15px] leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] resize-y"
            />
          </div>

          {/* Smart Reply Screenshot Upload + Explicit Consent */}
          {toolId === 'smart-reply' ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Conversation screenshot <span className="text-[var(--text-muted)] font-normal">(optional)</span>
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    PNG, JPEG, or WebP up to 8 MB. Processed only for this reply and never stored.
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileSelected}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[38px] px-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-tint-soft)] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
                  <span>{screenshotPreview ? 'Replace' : 'Upload'}</span>
                </button>
              </div>

              {screenshotPreview ? (
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3">
                    <img
                      src={screenshotPreview}
                      alt="Uploaded conversation preview"
                      className="w-24 h-24 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-2">
                      <label className="flex items-start gap-2 text-xs text-[var(--text-secondary)] cursor-pointer leading-snug">
                        <input
                          type="checkbox"
                          checked={screenshotConsent}
                          onChange={(e) => setScreenshotConsent(e.target.checked)}
                          className="mt-0.5 accent-[#C93B87]"
                        />
                        <span className="flex items-start gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#1E8A58] shrink-0 mt-0.5" />
                          I give permission to read this screenshot to suggest replies.
                        </span>
                      </label>
                      <button
                        type="button"
                        onClick={clearScreenshot}
                        className="text-xs font-medium text-[#C93B47] hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove screenshot</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          {/* Optional extra context */}
          {(toolId === 'smart-reply' || toolId === 'message-generator') ? (
            <div>
              <label htmlFor="context-input" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                Extra context <span className="text-[var(--text-muted)] font-normal">(optional)</span>
              </label>
              <input
                id="context-input"
                type="text"
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="e.g., I am available after 5 PM, keep it concise..."
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
              />
            </div>
          ) : null}

          {/* Tone selector (all except Grammar Fix) */}
          {toolId !== 'grammar-fix' ? (
            <ToneSelector
              label="Desired tone"
              options={TONES}
              value={tone}
              onChange={setTone}
            />
          ) : null}

          {/* Language selector (all except Translation) */}
          {toolId !== 'translation' ? (
            <div>
              <label htmlFor="output-lang" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
                Output language
              </label>
              <select
                id="output-lang"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
              >
                {LANGUAGES.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>
          ) : null}

          {/* Starter examples */}
          {starters.length > 0 && !primaryInput.trim() ? (
            <div className="pt-1">
              <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
                Try an example
              </p>
              <div className="space-y-1.5">
                {starters.map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setPrimaryInput(example)}
                    className="w-full text-left text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-tint-soft)] border border-[var(--border-subtle)] rounded-xl px-3 py-2 transition-colors cursor-pointer leading-snug"
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] px-6 rounded-2xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ToolIcon toolId={toolId} className="w-4 h-4" />
            <span>
              {loading
                ? 'Generating...'
                : toolId === 'grammar-fix'
                  ? 'Check & improve'
                  : toolId === 'translation'
                    ? 'Translate message'
                    : toolId === 'tone-changer'
                      ? 'Rewrite tone'
                      : toolId === 'email-writer'
                        ? 'Write email'
                        : toolId === 'smart-reply'
                          ? 'Generate replies'
                          : 'Generate options'}
            </span>
          </button>
        </form>

        {/* Results Pane */}
        <div className="xl:col-span-7 space-y-4">
          {error ? <ErrorBanner message={error} onRetry={() => handleGenerate()} /> : null}

          {loading ? (
            <div className="space-y-4">
              <LoadingState
                label={
                  toolId === 'translation'
                    ? `Translating naturally to ${targetLanguage}...`
                    : toolId === 'grammar-fix'
                      ? 'Checking grammar, punctuation, and clarity...'
                      : 'Writing tailored options for you...'
                }
              />
              <LoadingState label="Polishing tone and nuance..." />
            </div>
          ) : null}

          {!loading && smartReplyMeta && optionsResult ? (
            <div className="surface-card rounded-2xl p-4 bg-[var(--surface-tint-soft)] border-[var(--border-subtle)]">
              <p className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[var(--accent-soft)] mb-1">
                Context understood
              </p>
              <p className="text-sm text-[var(--text-primary)] leading-snug">
                {smartReplyMeta.contextSummary}
              </p>
              {screenshotBase64 && smartReplyMeta.detectedMessage ? (
                <p className="text-xs text-[var(--text-secondary)] mt-2 pt-2 border-t border-[var(--border-subtle)]">
                  Detected message: “{smartReplyMeta.detectedMessage}”
                </p>
              ) : null}
            </div>
          ) : null}

          {!loading && optionsResult ? (
            <div className="space-y-4">
              {optionsResult.map((opt, idx) => (
                <ResultCard
                  key={`${opt.label}-${idx}`}
                  indexLabel={`Option 0${idx + 1}`}
                  label={opt.label}
                  tone={opt.tone}
                  note={opt.note}
                  text={opt.text}
                  isFavorite={isTextFavorited(opt.text)}
                  onCopy={() => onNotify('Copied to clipboard')}
                  onRegenerate={() => handleGenerate()}
                  onToggleFavorite={(editedText) =>
                    onToggleFavorite({
                      toolId,
                      toolTitle: toolMeta.title,
                      label: opt.label,
                      tone: opt.tone,
                      language,
                      text: editedText,
                      folder: TOOL_DEFAULT_FOLDER[toolId],
                    })
                  }
                />
              ))}
            </div>
          ) : null}

          {!loading && emailResult ? (
            <div className="space-y-4">
              <ResultCard
                indexLabel="Primary draft"
                label="Complete email"
                tone={tone}
                subject={emailResult.subject}
                text={`${emailResult.body}\n\n${emailResult.closing}`}
                note="Edit any line directly before copying."
                isFavorite={isTextFavorited(`${emailResult.body}\n\n${emailResult.closing}`)}
                onCopy={() => onNotify('Email copied to clipboard')}
                onRegenerate={() => handleGenerate()}
                onToggleFavorite={(editedText, editedSubject) =>
                  onToggleFavorite({
                    toolId,
                    toolTitle: toolMeta.title,
                    label: emailCategory,
                    tone,
                    language,
                    subject: editedSubject,
                    text: editedText,
                    folder: 'Emails',
                  })
                }
              />
              <ResultCard
                indexLabel="Alternative"
                label="Short & concise version"
                tone="Concise"
                subject={emailResult.alternativeSubject}
                text={emailResult.shortBody}
                note="Great for busy executives or mobile reading."
                isFavorite={isTextFavorited(emailResult.shortBody)}
                onCopy={() => onNotify('Short email copied')}
                onToggleFavorite={(editedText, editedSubject) =>
                  onToggleFavorite({
                    toolId,
                    toolTitle: toolMeta.title,
                    label: `${emailCategory} (Short)`,
                    tone: 'Concise',
                    language,
                    subject: editedSubject,
                    text: editedText,
                    folder: 'Emails',
                  })
                }
              />
            </div>
          ) : null}

          {!loading && grammarResult ? (
            <div className="space-y-4">
              <ResultCard
                indexLabel="Polished"
                label="Corrected message"
                tone={clarityMode}
                text={grammarResult.correctedText}
                note={grammarResult.summary}
                isFavorite={isTextFavorited(grammarResult.correctedText)}
                onCopy={() => onNotify('Corrected text copied')}
                onRegenerate={() => handleGenerate()}
                onToggleFavorite={(editedText) =>
                  onToggleFavorite({
                    toolId,
                    toolTitle: toolMeta.title,
                    label: 'Grammar Fix',
                    tone: clarityMode,
                    language,
                    text: editedText,
                    folder: 'Work',
                  })
                }
              />
              <GrammarDiffView original={lastSubmittedText || primaryInput} result={grammarResult} />
            </div>
          ) : null}

          {!loading && translationResult ? (
            <div className="space-y-4">
              <ResultCard
                indexLabel={`${translationResult.detectedSource} → ${targetLanguage}`}
                label="Natural translation"
                tone={tone}
                text={translationResult.translatedText}
                note={
                  translationResult.transliteration
                    ? `Pronunciation: ${translationResult.transliteration}`
                    : translationResult.toneNote
                }
                isFavorite={isTextFavorited(translationResult.translatedText)}
                onCopy={() => onNotify('Translation copied')}
                onRegenerate={() => handleGenerate()}
                onToggleFavorite={(editedText) =>
                  onToggleFavorite({
                    toolId,
                    toolTitle: toolMeta.title,
                    label: `${targetLanguage} translation`,
                    tone,
                    language: targetLanguage,
                    text: editedText,
                    folder: 'Personal',
                  })
                }
              />
              {translationResult.toneNote && translationResult.transliteration ? (
                <div className="surface-card rounded-2xl p-4 text-sm text-[var(--text-secondary)]">
                  <span className="font-semibold text-[var(--text-primary)]">Nuance note: </span>
                  {translationResult.toneNote}
                </div>
              ) : null}
              <ResultCard
                indexLabel="Option 02"
                label="Alternative phrasing"
                tone="Alternative"
                text={translationResult.alternativeTranslation}
                note={`Another natural way to say this in ${targetLanguage}.`}
                isFavorite={isTextFavorited(translationResult.alternativeTranslation)}
                onCopy={() => onNotify('Alternative translation copied')}
                onToggleFavorite={(editedText) =>
                  onToggleFavorite({
                    toolId,
                    toolTitle: toolMeta.title,
                    label: `${targetLanguage} (Alt)`,
                    tone: 'Alternative',
                    language: targetLanguage,
                    text: editedText,
                    folder: 'Personal',
                  })
                }
              />
            </div>
          ) : null}

          {!loading && !optionsResult && !emailResult && !grammarResult && !translationResult && !error ? (
            <div className="surface-card rounded-3xl p-8 md:p-10 text-center min-h-[280px] flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-2xl bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)] flex items-center justify-center mb-4">
                <ToolIcon toolId={toolId} className="w-6 h-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Your generated options will appear here
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-sm mt-1.5 leading-relaxed">
                Fill in the details on the left and click generate to receive natural, editable drafts ready to copy or save.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
