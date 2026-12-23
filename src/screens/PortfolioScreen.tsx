import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { APP_NAME, APP_SUBTITLE, APP_TAGLINE, TOOLS } from '../constants';
import type { ToolId } from '../types';
import { MozhivaCanvas } from '../components/MozhivaCanvas';
import { MozhivaIcon } from '../components/MozhivaBrand';
import { ToolIcon } from '../components/ToolIcon';

interface PortfolioScreenProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenApp: () => void;
  onOpenTool: (toolId: ToolId) => void;
  onNotify: (msg: string) => void;
}

interface GalleryItem {
  id: string;
  src: string;
  title: string;
  meta: string;
  caption: string;
  alt: string;
  aspectClass: string;
  spanClass: string;
}

const LIVE_DEMO_URL = 'https://ais-pre-ba5hhli67m4yrz3lff4ycd-463883744314.asia-east1.run.app';
const CONTACT_EMAIL = 'connectwithraja3005@gmail.com';

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'hero',
    src: '/src/assets/images/portfolio_hero_showcase_1798016993819.jpg',
    title: 'Cross-Device Experience',
    meta: 'Web & Mobile · Responsive Shell',
    caption:
      'Mozhiva running across desktop and mobile over the signature swirling blush-pink and lavender canvas, pairing a sticky tool sidebar with a compact quick-composer dashboard.',
    alt: 'Mozhiva AI Message Maker displayed on a laptop and smartphone over a soft pink-lavender wave canvas',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-2',
  },
  {
    id: 'mobile',
    src: '/src/assets/images/portfolio_mobile_screens_1798016993109.jpg',
    title: 'Mobile-First Flows',
    meta: 'PWA · Touch Navigation',
    caption:
      'Three core screens designed for thumb navigation: the 4-step welcome tour, the 8-tool home dashboard, and the tone-aware Smart Reply workspace.',
    alt: 'Three smartphones showcasing Mozhiva onboarding, home dashboard, and Smart Reply screens',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'desktop',
    src: '/src/assets/images/portfolio_desktop_workspace_1798016996365.jpg',
    title: 'Unified Two-Column Workspace',
    meta: 'Desktop · Editable AI Outputs',
    caption:
      'Every communication tool shares one calm two-column pattern: structured prompt controls on the left, side-by-side diffs and editable result cards on the right.',
    alt: 'Desktop browser mockup of Mozhiva showing Tone Changer and Grammar Fix side-by-side comparison',
    aspectClass: 'aspect-[16/9]',
    spanClass: 'md:col-span-1',
  },
  {
    id: 'brand',
    src: '/src/assets/images/portfolio_brand_kit_1798016997828.jpg',
    title: 'Visual Identity & UI System',
    meta: 'Brand · Accessible Dual Theme',
    caption:
      'A disciplined blush-to-plum palette anchored by crisp white cards, custom squircle app icons for Android and iOS home screens, and accessible dark mode parity.',
    alt: 'Mozhiva brand identity sheet with app icon, color swatches, wordmark, and UI cards',
    aspectClass: 'aspect-[4/3]',
    spanClass: 'md:col-span-1',
  },
];

const PALETTE_SWATCHES = [
  { name: 'Pure White', hex: '#FFFFFF', textDark: true },
  { name: 'Soft Blush', hex: '#FDF5FC', textDark: true },
  { name: 'Light Pink', hex: '#FCE4F4', textDark: true },
  { name: 'Accent Magenta', hex: '#C22F84', textDark: false },
  { name: 'Deep Plum', hex: '#261047', textDark: false },
] as const;

const METRICS = [
  { value: '8', label: 'Specialized AI tools' },
  { value: '12', label: 'Relationship tones' },
  { value: '10', label: 'Supported languages' },
  { value: '60/min', label: 'API rate limit per IP' },
] as const;

const TOOL_FILTERS = ['All', 'Reply', 'Write', 'Polish', 'Connect'] as const;
type ToolFilter = (typeof TOOL_FILTERS)[number];

const STACK_GROUPS = [
  {
    title: 'Frontend & PWA',
    items: [
      'React 19 with TypeScript and Vite 8',
      'Tailwind CSS v4 with dual light & dark semantic tokens',
      'vite-plugin-pwa with Workbox offline caching & standalone manifest',
      'Lucide Icons, Plus Jakarta Sans, DM Sans, and JetBrains Mono',
    ],
  },
  {
    title: 'Backend & AI Layer',
    items: [
      'Express 4 + Node.js 22 full-stack server (server.ts)',
      'Server-side-only @google/genai SDK with structured JSON schemas',
      'Multimodal screenshot understanding with explicit consent check',
      'Sliding-window rate limiting and 8 MB upload validation',
    ],
  },
  {
    title: 'Experience & Flows',
    items: [
      '4-step Onboarding tour with optional display name setup',
      'Searchable History with prompt reuse across all 8 tools',
      'Favorites organized across 6 custom folders',
      'User-approved Writing Memory and one-click JSON export',
    ],
  },
  {
    title: 'Privacy & Accessibility',
    items: [
      'GEMINI_API_KEY never exposed to browser bundles',
      'Requests sent with store: false and zero private content logging',
      'WCAG-conscious contrast, visible focus rings, and tabular numerals',
      'Reduced-motion support and responsive 44px mobile touch targets',
    ],
  },
] as const;

const CASE_STUDY_MARKDOWN = `# Mozhiva — AI Message Maker
Tagline: Say Better. Connect Deeper.
Category: Full-Stack AI Web App · Installable PWA
Live Demo: ${LIVE_DEMO_URL}
Contact: ${CONTACT_EMAIL}

## Overview
Mozhiva is a mobile-first AI communication assistant featuring 8 specialized writing workspaces, 12 tones, 10 languages, screenshot-aware replies, side-by-side grammar diffs, and local-first privacy.

## Problem
Generic AI chat boxes force repetitive prompting, lose formatting on emails and replies, offer weak tone control, and expose sensitive drafts without clear privacy boundaries.

## Solution
- Task-specific workspaces returning structured, editable JSON drafts
- Multimodal Smart Reply with explicit screenshot consent
- Local-first history, foldered favorites, writing memory, and JSON export
- Installable Progressive Web App with custom Android & iOS icons

## Tech Stack
React 19 · TypeScript · Vite 8 · Tailwind CSS v4 · Express 4 · Node.js 22 · @google/genai · vite-plugin-pwa (Workbox)

## 8 Communication Tools
1. Smart Reply
2. Message Generator
3. Tone Changer (12 tones)
4. Email Writer
5. Social Media Messages
6. Grammar Fix (side-by-side comparison)
7. Translation (10 languages + phonetic transliteration)
8. Professional Communication
`;

function ShowcaseImage({
  item,
  onOpen,
  priority = false,
}: {
  item: GalleryItem;
  onOpen: () => void;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full h-full overflow-hidden rounded-2xl bg-[var(--surface-tint-soft)] text-left cursor-pointer focus-visible:outline-2"
      aria-label={`Inspect ${item.title}`}
    >
      {failed ? (
        <div className={`w-full h-full ${item.aspectClass} flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[var(--surface-card-solid)] to-[var(--surface-tint)]`}>
          <MozhivaIcon size="lg" />
          <p className="font-display font-semibold text-base text-[var(--text-primary)] mt-4">
            {item.title}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{item.meta}</p>
        </div>
      ) : (
        <img
          src={item.src}
          alt={item.alt}
          loading={priority ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full ${priority ? 'h-full lg:h-full' : 'h-full'} ${item.aspectClass} object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]`}
        />
      )}
    </button>
  );
}

export function PortfolioScreen({
  darkMode,
  onToggleDarkMode,
  onOpenApp,
  onOpenTool,
  onNotify,
}: PortfolioScreenProps) {
  const [filter, setFilter] = useState<ToolFilter>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % GALLERY_ITEMS.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex]);

  const handleCopy = async (key: string, value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      onNotify(`${label} copied`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      onNotify('Copy unavailable in this browser');
    }
  };

  const filteredTools =
    filter === 'All' ? TOOLS : TOOLS.filter((tool) => tool.category === filter);

  const activeLightboxItem = lightboxIndex !== null ? GALLERY_ITEMS[lightboxIndex] : null;

  return (
    <div className="min-h-screen relative text-[var(--text-primary)]">
      <MozhivaCanvas />

      {/* Three-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-10 bg-[var(--surface-canvas)]/88 backdrop-blur-lg border-b border-[var(--border-subtle)] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onOpenApp}
          className="font-display text-lg font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2.5"
        >
          <MozhivaIcon size="sm" />
          <span>{APP_NAME}</span>
        </button>

        <nav
          aria-label="Portfolio sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-secondary)]"
        >
          <a
            href="#overview"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            Overview
          </a>
          <a
            href="#gallery"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            Gallery
          </a>
          <a
            href="#tools"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            Tools
          </a>
          <a
            href="#architecture"
            className="hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0"
          >
            Stack
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenApp}
            className="min-h-[40px] px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Open App</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-20 lg:space-y-24">
        {/* Split-Screen Hero */}
        <section id="overview" className="scroll-mt-24 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium text-[var(--text-secondary)] flex flex-wrap items-center gap-2">
                <span>Case study</span>
                <span aria-hidden="true">·</span>
                <span>Full-stack AI web app</span>
                <span aria-hidden="true">·</span>
                <span>Installable PWA</span>
              </p>

              <h1 className="font-display text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.08] font-extrabold tracking-tight text-[var(--text-primary)] text-balance">
                {APP_SUBTITLE}
              </h1>

              <p className="text-[15px] md:text-base leading-relaxed text-[var(--text-secondary)] max-w-[58ch]">
                <strong className="font-semibold text-[var(--text-primary)]">{APP_NAME}</strong> ({APP_TAGLINE}) is a calm, mobile-first AI communication studio that turns quick thoughts, emails, and chat screenshots into natural, tone-matched drafts—built with local-first privacy and zero clutter.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenApp}
                  className="min-h-[44px] px-6 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
                >
                  <span>Try live workspace</span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleCopy('case-study-hero', CASE_STUDY_MARKDOWN, 'Case study')}
                  className="min-h-[44px] px-5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card)] hover:bg-[var(--surface-tint-soft)] text-[var(--text-primary)] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
                >
                  {copiedKey === 'case-study-hero' ? (
                    <Check className="w-4 h-4 text-[var(--color-status-success)] shrink-0" />
                  ) : (
                    <Copy className="w-4 h-4 shrink-0" />
                  )}
                  <span>Copy case study</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 flex">
              <div className="surface-card rounded-3xl p-2.5 w-full flex">
                <ShowcaseImage
                  item={GALLERY_ITEMS[0]}
                  onOpen={() => setLightboxIndex(0)}
                  priority
                />
              </div>
            </div>
          </div>

          {/* Full-width 4-column key highlights strip below hero split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[var(--border-subtle)] py-6 gap-y-6 gap-x-6">
            {METRICS.map((metric) => (
              <div key={metric.label}>
                <p className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums">
                  {metric.value}
                </p>
                <p className="text-xs md:text-sm text-[var(--text-secondary)] mt-1">
                  {metric.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Editorial Narrative: Problem, Solution, Privacy */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          <div className="space-y-2.5">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              01. The problem
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Generic AI chat boxes ask users to invent prompts from scratch for every reply, strip structure from emails, struggle with subtle relationship tone, and leave sensitive drafts feeling exposed.
            </p>
          </div>
          <div className="space-y-2.5">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              02. The solution
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              Eight purpose-built forms return structured, editable outputs with side-by-side grammar comparisons, screenshot-aware Smart Replies, and natural multilingual translations with phonetic transliteration.
            </p>
          </div>
          <div className="space-y-2.5">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              03. Local-first craft
            </h2>
            <p className="text-[15px] leading-relaxed text-[var(--text-secondary)]">
              History, favorites, profile, and user-approved writing memory stay on the device with JSON export, while the Express backend proxies Gemini calls server-side with zero private message logging.
            </p>
          </div>
        </section>

        {/* Visual Showcase Bento Grid */}
        <section id="gallery" className="scroll-mt-24 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                App showcase & identity
              </h2>
              <p className="text-sm text-[var(--text-secondary)] max-w-[60ch]">
                Select any screen mockup to open it fullscreen with keyboard navigation. Generated concept mockups sit alongside the live Mozhiva color tokens.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {GALLERY_ITEMS.slice(1).map((item, idx) => (
              <figure
                key={item.id}
                className={`surface-card rounded-3xl p-4 space-y-4 ${
                  idx === 2 ? 'md:col-span-1' : ''
                }`}
              >
                <div className="overflow-hidden rounded-2xl">
                  <ShowcaseImage item={item} onOpen={() => setLightboxIndex(idx + 1)} />
                </div>
                <figcaption className="px-1 space-y-1">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <span className="text-xs text-[var(--text-muted)] whitespace-nowrap shrink-0">
                      {item.meta}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}

            {/* Interactive Live Palette Card paired with Brand Identity tile */}
            <div className="surface-card rounded-3xl p-6 flex flex-col justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <MozhivaIcon size="md" />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      Design system tokens
                    </h3>
                    <p className="text-xs text-[var(--text-muted)]">
                      Plus Jakarta Sans · DM Sans · JetBrains Mono
                    </p>
                  </div>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed pt-1">
                  Built on an airy 75% white and 25% blush-lavender canvas with plum high-contrast text and a coordinated dark mode. Click any swatch to copy its hex value.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PALETTE_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    onClick={() => handleCopy(swatch.hex, swatch.hex, `${swatch.name} (${swatch.hex})`)}
                    className="min-h-[56px] rounded-2xl border border-[var(--border-subtle)] px-4 py-3 flex items-center justify-between gap-2 text-left transition-transform duration-150 hover:scale-[1.01] cursor-pointer"
                    style={{ backgroundColor: swatch.hex }}
                  >
                    <div>
                      <p
                        className={`text-sm font-semibold leading-tight ${
                          swatch.textDark ? 'text-[#261047]' : 'text-white'
                        }`}
                      >
                        {swatch.name}
                      </p>
                      <p
                        className={`text-xs font-mono tabular-nums mt-0.5 ${
                          swatch.textDark ? 'text-[#5A4B70]' : 'text-white/80'
                        }`}
                      >
                        {swatch.hex}
                      </p>
                    </div>
                    {copiedKey === swatch.hex ? (
                      <Check
                        className={`w-4 h-4 shrink-0 ${
                          swatch.textDark ? 'text-[#1E8A58]' : 'text-white'
                        }`}
                      />
                    ) : (
                      <Copy
                        className={`w-3.5 h-3.5 shrink-0 opacity-70 ${
                          swatch.textDark ? 'text-[#5A4B70]' : 'text-white'
                        }`}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive 8-Tool Index */}
        <section id="tools" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                Eight specialized tools
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Filter by workflow or open any tool directly inside the live workspace.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter tools by category"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] self-start md:self-auto"
            >
              {TOOL_FILTERS.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(cat)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredTools.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => onOpenTool(tool.id)}
                className="surface-card rounded-2xl p-5 text-left flex flex-col justify-between gap-4 hover:bg-[var(--surface-card-solid)] transition-colors cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)] flex items-center justify-center">
                    <ToolIcon toolId={tool.id} className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-[var(--text-muted)]">{tool.category}</p>
                    <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                      {tool.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[var(--accent-soft)] inline-flex items-center gap-1 group-hover:underline">
                  <span>Open tool</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Architecture & Stack Summary */}
        <section id="architecture" className="scroll-mt-24 space-y-8">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Technical stack & architecture
            </h2>
            <p className="text-sm text-[var(--text-secondary)] max-w-[65ch]">
              Engineered as a single full-stack Node.js and Vite repository with clean separation between browser UI, local persistence, and server-side Gemini inference.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[var(--border-subtle)] pt-8">
            {STACK_GROUPS.map((group) => (
              <div key={group.title} className="space-y-3">
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  {group.title}
                </h3>
                <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="pb-2 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Shareable Links & Copy Kit */}
        <section className="surface-card rounded-3xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-xl md:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              Add Mozhiva to your portfolio
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Copy the live demo link or the formatted Markdown case study for GitHub, LinkedIn, Behance, or your personal site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleCopy('live-url', LIVE_DEMO_URL, 'Live URL')}
              className="min-h-[42px] px-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card-solid)] hover:bg-[var(--surface-tint-soft)] text-sm font-medium text-[var(--text-primary)] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {copiedKey === 'live-url' ? (
                <Check className="w-4 h-4 text-[var(--color-status-success)]" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>Copy live URL</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy('case-study-footer', CASE_STUDY_MARKDOWN, 'Markdown case study')}
              className="min-h-[42px] px-5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              {copiedKey === 'case-study-footer' ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>Copy Markdown</span>
            </button>
          </div>
        </section>
      </main>

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--surface-canvas)]/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--text-secondary)]">
          <div className="flex items-center gap-2.5">
            <MozhivaIcon size="sm" />
            <span>{APP_NAME}</span>
            <span aria-hidden="true">·</span>
            <span>{APP_TAGLINE}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap"
            >
              <Mail className="w-4 h-4" />
              <span>{CONTACT_EMAIL}</span>
            </a>

            <button
              type="button"
              onClick={onToggleDarkMode}
              className="inline-flex items-center gap-1.5 hover:text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* Fullscreen Lightbox Viewer */}
      {activeLightboxItem && lightboxIndex !== null ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 bg-[#120A1E]/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 lg:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="flex items-center justify-between gap-4 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0">
              <p className="font-display text-base sm:text-lg font-semibold truncate">
                {activeLightboxItem.title}
              </p>
              <p className="text-xs text-white/75 tabular-nums">
                {lightboxIndex + 1} / {GALLERY_ITEMS.length} · {activeLightboxItem.meta}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="min-h-[44px] min-w-[44px] rounded-xl bg-white/12 hover:bg-white/22 text-white flex items-center justify-center shrink-0 cursor-pointer"
              aria-label="Close image preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 min-h-0 flex items-center justify-center gap-3 sm:gap-6 my-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() =>
                setLightboxIndex((lightboxIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length)
              }
              className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-xl bg-white/12 hover:bg-white/22 text-white items-center justify-center shrink-0 cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <img
              src={activeLightboxItem.src}
              alt={activeLightboxItem.alt}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() => setLightboxIndex((lightboxIndex + 1) % GALLERY_ITEMS.length)}
              className="hidden sm:flex min-h-[44px] min-w-[44px] rounded-xl bg-white/12 hover:bg-white/22 text-white items-center justify-center shrink-0 cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <p
            className="text-center text-sm text-white/85 max-w-2xl mx-auto leading-relaxed"
            onClick={(e) => e.stopPropagation()}
          >
            {activeLightboxItem.caption}
          </p>
        </div>
      ) : null}
    </div>
  );
}
