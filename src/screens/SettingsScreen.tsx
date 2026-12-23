import { useState, type FormEvent } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  Download,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
} from 'lucide-react';
import { APP_NAME, APP_SUBTITLE, APP_TAGLINE, LANGUAGES, TONES, WRITING_STYLES } from '../constants';
import { MozhivaFullLogo } from '../components/MozhivaBrand';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { MemoryNote, UserPreferences, UserProfile } from '../types';

interface SettingsScreenProps {
  profile: UserProfile;
  preferences: UserPreferences;
  memory: MemoryNote[];
  onUpdateProfile: (profile: UserProfile) => void;
  onUpdatePreferences: (patch: Partial<UserPreferences>) => void;
  onAddMemory: (content: string) => void;
  onDeleteMemory: (id: string) => void;
  onClearMemory: () => void;
  onExportData: () => void;
  onReplayOnboarding: () => void;
  onClearAllData: () => void;
  onOpenPortfolio: () => void;
  onNotify: (msg: string) => void;
}

export function SettingsScreen({
  profile,
  preferences,
  memory,
  onUpdateProfile,
  onUpdatePreferences,
  onAddMemory,
  onDeleteMemory,
  onClearMemory,
  onExportData,
  onReplayOnboarding,
  onClearAllData,
  onOpenPortfolio,
  onNotify,
}: SettingsScreenProps) {
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [role, setRole] = useState(profile.role);
  const [memoryDraft, setMemoryDraft] = useState('');
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [confirmClearMemory, setConfirmClearMemory] = useState(false);
  const [showBlueprint, setShowBlueprint] = useState(false);

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim(),
      email: email.trim(),
      role: role.trim(),
    });
    onNotify('Profile saved');
  };

  const handleAddMemoryNote = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = memoryDraft.trim();
    if (!cleaned) return;
    onAddMemory(cleaned);
    setMemoryDraft('');
    onNotify('Writing note added');
  };

  const togglePreferredTone = (toneName: string) => {
    const exists = preferences.preferredTones.includes(toneName);
    const next = exists
      ? preferences.preferredTones.filter((t) => t !== toneName)
      : [...preferences.preferredTones, toneName].slice(0, 6);
    onUpdatePreferences({ preferredTones: next });
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
          Settings
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Personalize your writing voice, language defaults, appearance, and local privacy controls.
        </p>
      </div>

      {/* About Mozhiva Brand Card */}
      <section className="surface-card rounded-3xl p-5 md:p-6 flex flex-col sm:flex-row items-center gap-6">
        <MozhivaFullLogo className="w-36 h-36 sm:w-40 sm:h-40 shrink-0" />
        <div className="text-center sm:text-left">
          <p className="text-xs font-medium text-[var(--accent-primary)] dark:text-[var(--accent-soft)]">
            {APP_TAGLINE}
          </p>
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-0.5">
            {APP_NAME}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-md leading-relaxed">
            {APP_SUBTITLE} — one calm workspace for smart replies, tailored messages, emails, tone rewrites, grammar fixes, and multilingual translations.
          </p>
          <div className="mt-4 flex flex-wrap justify-center sm:justify-start items-center gap-2.5">
            <PWAInstallButton variant="settings" />
            <button
              type="button"
              onClick={onOpenPortfolio}
              className="min-h-[40px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card-solid)] hover:bg-[var(--surface-tint-soft)] text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Briefcase className="w-4 h-4 shrink-0 text-[var(--accent-primary)] dark:text-[var(--accent-soft)]" />
              <span>View portfolio page</span>
            </button>
          </div>
        </div>
      </section>

      {/* Profile Section */}
      <form onSubmit={handleSaveProfile} className="surface-card rounded-3xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Profile
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Used to personalize greetings and email sign-offs. Stored only on this device.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Display name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="profile-email" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Email <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
          <div>
            <label htmlFor="profile-role" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Role <span className="text-[var(--text-muted)] font-normal">(optional)</span>
            </label>
            <input
              id="profile-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Designer, Engineer, Founder..."
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="pt-1 flex justify-end">
          <button
            type="submit"
            className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Save profile
          </button>
        </div>
      </form>

      {/* AI Preferences */}
      <section className="surface-card rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Writing preferences
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              These defaults pre-fill each tool and shape your generated drafts.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-[var(--text-primary)] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={preferences.personalizationEnabled}
              onChange={(e) => onUpdatePreferences({ personalizationEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#C93B87]"
            />
            <span>Apply personalization</span>
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pref-style" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Preferred writing style
            </label>
            <select
              id="pref-style"
              value={preferences.writingStyle}
              onChange={(e) => onUpdatePreferences({ writingStyle: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
            >
              {WRITING_STYLES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pref-lang" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Default language
            </label>
            <select
              id="pref-lang"
              value={preferences.defaultLanguage}
              onChange={(e) => onUpdatePreferences({ defaultLanguage: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="pref-tone" className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">
              Default tone
            </label>
            <select
              id="pref-tone"
              value={preferences.defaultTone}
              onChange={(e) => onUpdatePreferences({ defaultTone: e.target.value })}
              className="w-full min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 text-sm text-[var(--text-primary)]"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-[var(--text-primary)] mb-2">
            Favorite tones <span className="text-xs text-[var(--text-muted)] font-normal">(up to 6)</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => {
              const active = preferences.preferredTones.includes(t);
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => togglePreferredTone(t)}
                  aria-pressed={active}
                  className={`min-h-[34px] px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--surface-tint)] border-[var(--accent-soft)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)]'
                      : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* AI Memory Manager */}
      <section className="surface-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Writing memory
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5 max-w-xl">
              Add explicit preferences like “Avoid exclamation marks in client emails” or “Keep WhatsApp replies short.” Sensitive conversations are never stored automatically.
            </p>
          </div>
          {memory.length > 0 ? (
            <button
              type="button"
              onClick={() => setConfirmClearMemory(true)}
              className="text-xs font-medium text-[#C93B47] hover:underline cursor-pointer"
            >
              Clear all
            </button>
          ) : null}
        </div>

        <form onSubmit={handleAddMemoryNote} className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={memoryDraft}
            onChange={(e) => setMemoryDraft(e.target.value)}
            maxLength={240}
            placeholder="e.g., Sign off friendly emails with 'Warm regards,'"
            className="flex-1 min-h-[42px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="submit"
            className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add note</span>
          </button>
        </form>

        {memory.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-2">
            No custom writing notes added yet.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-subtle)]">
            {memory.map((note) => (
              <li key={note.id} className="py-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[var(--text-primary)] leading-snug">{note.content}</span>
                <button
                  type="button"
                  onClick={() => onDeleteMemory(note.id)}
                  className="min-h-[34px] min-w-[34px] rounded-lg text-[var(--text-muted)] hover:text-[#C93B47] hover:bg-[#FEF2F3] dark:hover:bg-[#311B1E] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Delete writing note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Appearance & Privacy */}
      <section className="surface-card rounded-3xl p-6 space-y-5">
        <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
          Appearance and privacy
        </h2>

        <div className="flex items-center justify-between gap-4 py-1">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Theme</p>
            <p className="text-xs text-[var(--text-secondary)]">Switch between the signature white & pink light theme and dark mode.</p>
          </div>
          <button
            type="button"
            onClick={() => onUpdatePreferences({ darkMode: !preferences.darkMode })}
            className="min-h-[40px] px-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] hover:bg-[var(--surface-tint-soft)] text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {preferences.darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span>{preferences.darkMode ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onExportData();
              onNotify('Export downloaded');
            }}
            className="min-h-[40px] px-4 rounded-xl border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--surface-tint-soft)] inline-flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export my data (JSON)</span>
          </button>

          <button
            type="button"
            onClick={onReplayOnboarding}
            className="min-h-[40px] px-4 rounded-xl border border-[var(--border-subtle)] text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] inline-flex items-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Replay welcome tour</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearData(true)}
            className="min-h-[40px] px-4 rounded-xl border border-[#F3C6CA] dark:border-[#6B2D34] text-sm font-medium text-[#C93B47] dark:text-[#F07A84] hover:bg-[#FEF2F3] dark:hover:bg-[#311B1E] inline-flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete all local data</span>
          </button>
        </div>
      </section>

      {/* Expandable Production Reference Blueprint */}
      <section className="surface-card rounded-3xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBlueprint((prev) => !prev)}
          className="w-full p-6 flex items-center justify-between gap-4 text-left hover:bg-[var(--surface-tint-soft)] transition-colors cursor-pointer"
          aria-expanded={showBlueprint}
        >
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Architecture & mobile blueprint
            </h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              REST API endpoints, PostgreSQL schema overview, and cross-platform roadmap from your specification.
            </p>
          </div>
          {showBlueprint ? (
            <ChevronUp className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[var(--text-secondary)] shrink-0" />
          )}
        </button>

        {showBlueprint ? (
          <div className="px-6 pb-6 pt-2 border-t border-[var(--border-subtle)] space-y-5 text-sm">
            <div>
              <h3 className="font-display font-semibold text-[var(--text-primary)] mb-2">
                Active server API routes
              </h3>
              <pre className="font-mono text-xs rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-4 overflow-x-auto leading-relaxed text-[var(--text-primary)]">
{`POST /api/v1/messages/smart-reply     (text + optional screenshot OCR)
POST /api/v1/messages/generate        (multi-version drafts)
POST /api/v1/messages/tone-change     (12-tone meaning-preserving rewrite)
POST /api/v1/messages/email           (subject, body, closing + short alt)
POST /api/v1/messages/grammar-fix     (correction + itemized diff)
POST /api/v1/messages/translate       (10 languages + transliteration)
POST /api/v1/messages/social          (platform-specific formats & wishes)
POST /api/v1/messages/professional    (workplace & stakeholder notes)
GET  /api/v1/health                   (liveness check)`}
              </pre>
            </div>

            <div>
              <h3 className="font-display font-semibold text-[var(--text-primary)] mb-2">
                Relational schema (PostgreSQL + pgvector)
              </h3>
              <pre className="font-mono text-xs rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-4 overflow-x-auto leading-relaxed text-[var(--text-primary)]">
{`users (id UUID PK, firebase_uid UNIQUE, email, created_at)
user_profiles (user_id FK, display_name, role, avatar_url)
user_preferences (user_id FK, writing_style, default_language, preferred_tones JSONB)
user_memory (id UUID PK, user_id FK, content, embedding VECTOR(768), consented_at)
generated_messages (id UUID PK, user_id FK, tool_type, prompt_summary, tone, output JSONB)
favorite_messages (id UUID PK, user_id FK, folder, subject, text, created_at)
usage_tracking (id UUID PK, user_id FK, endpoint, tokens_used, created_at)`}
              </pre>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[var(--text-secondary)]">
              <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-4">
                <p className="font-semibold text-[var(--text-primary)] mb-1.5">Flutter client modules</p>
                <p className="font-mono leading-relaxed">
                  lib/app/ (router, theme)<br />
                  lib/core/ (network, storage, widgets)<br />
                  lib/features/ (onboarding, home, smart_reply, generator, tone_changer, email_writer, grammar_fix, translation, social, history, favorites, settings)
                </p>
              </div>
              <div className="rounded-2xl bg-[var(--surface-subtle)] border border-[var(--border-subtle)] p-4">
                <p className="font-semibold text-[var(--text-primary)] mb-1.5">FastAPI backend modules</p>
                <p className="font-mono leading-relaxed">
                  app/api/routes/ (v1 routers)<br />
                  app/ai/ (base_provider, gemini, openai, claude, prompts)<br />
                  app/models/, app/schemas/, app/services/<br />
                  alembic/ (versioned migrations)
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <ConfirmDialog
        open={confirmClearMemory}
        title="Clear all writing notes?"
        description="This removes every custom instruction from your writing memory. Your saved favorites and history stay intact."
        confirmLabel="Clear memory"
        destructive
        onCancel={() => setConfirmClearMemory(false)}
        onConfirm={() => {
          setConfirmClearMemory(false);
          onClearMemory();
          onNotify('Writing memory cleared');
        }}
      />

      <ConfirmDialog
        open={confirmClearData}
        title="Delete all local data?"
        description="This resets your profile, preferences, writing memory, history, and favorites stored on this device. This cannot be undone."
        confirmLabel="Delete everything"
        destructive
        onCancel={() => setConfirmClearData(false)}
        onConfirm={() => {
          setConfirmClearData(false);
          onClearAllData();
          onNotify('Local data cleared');
        }}
      />
    </div>
  );
}
