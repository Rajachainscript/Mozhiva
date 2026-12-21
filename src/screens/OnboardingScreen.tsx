import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { APP_NAME, ONBOARDING_SLIDES } from '../constants';
import { MozhivaCanvas } from '../components/MozhivaCanvas';
import { MozhivaFullLogo, MozhivaIcon } from '../components/MozhivaBrand';

interface OnboardingScreenProps {
  onComplete: (displayName: string) => void;
}

export function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');

  const isLast = step === ONBOARDING_SLIDES.length - 1;
  const slide = ONBOARDING_SLIDES[step];

  return (
    <div className="min-h-screen relative flex flex-col">
      <MozhivaCanvas />

      <header className="w-full max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 shrink-0">
          <MozhivaIcon size="sm" />
          <span className="font-display font-extrabold text-lg tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0">
            {APP_NAME}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onComplete(name.trim())}
          className="min-h-[40px] px-3 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip
        </button>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 md:px-8 py-6 md:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 surface-card rounded-3xl p-7 md:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[var(--accent-soft)] tabular-nums mb-4">
                {slide.index} / 0{ONBOARDING_SLIDES.length}
              </p>

              <h1 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-tight text-balance">
                {slide.title}
              </h1>

              <p className="mt-4 text-base text-[var(--text-secondary)] leading-relaxed max-w-md">
                {slide.description}
              </p>

              {isLast ? (
                <div className="mt-7 max-w-sm">
                  <label
                    htmlFor="onboarding-name"
                    className="block text-sm font-medium text-[var(--text-primary)] mb-2"
                  >
                    What should we call you? <span className="text-[var(--text-muted)] font-normal">(optional)</span>
                  </label>
                  <input
                    id="onboarding-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya, Alex, Raja"
                    maxLength={50}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--surface-card-solid)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </div>
              ) : (
                <ul className="mt-8 space-y-2.5 text-sm text-[var(--text-secondary)]">
                  {ONBOARDING_SLIDES.map((item, idx) => (
                    <li key={item.index} className="flex items-center gap-2.5">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px] font-semibold tabular-nums ${
                          idx <= step
                            ? 'bg-[var(--surface-tint)] text-[var(--accent-primary)] dark:text-[var(--accent-soft)]'
                            : 'bg-[var(--surface-subtle)] border border-[var(--border-subtle)] text-[var(--text-muted)]'
                        }`}
                      >
                        {idx < step ? <Check className="w-3 h-3" /> : idx + 1}
                      </span>
                      <span className={idx === step ? 'font-medium text-[var(--text-primary)]' : ''}>
                        {item.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-10 pt-6 border-t border-[var(--border-subtle)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5" role="tablist" aria-label="Onboarding steps">
                {ONBOARDING_SLIDES.map((item, idx) => (
                  <button
                    key={item.index}
                    type="button"
                    role="tab"
                    aria-selected={idx === step}
                    aria-label={`Step ${idx + 1}: ${item.title}`}
                    onClick={() => setStep(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      idx === step
                        ? 'w-7 bg-[var(--accent-primary)]'
                        : 'w-2 bg-[var(--border-strong)] hover:bg-[var(--accent-ring)]'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (isLast) {
                    onComplete(name.trim());
                  } else {
                    setStep((s) => s + 1);
                  }
                }}
                className="min-h-[46px] px-6 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{isLast ? 'Get Started' : 'Next'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex items-center justify-center">
            <MozhivaFullLogo className="w-full max-w-[460px] aspect-square" />
          </div>
        </div>
      </main>
    </div>
  );
}
