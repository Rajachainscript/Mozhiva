import { ArrowRight } from 'lucide-react';
import type { GrammarFixResponse } from '../types';

interface GrammarDiffViewProps {
  original: string;
  result: GrammarFixResponse;
}

export function GrammarDiffView({ original, result }: GrammarDiffViewProps) {
  return (
    <div className="space-y-4">
      <div className="surface-card rounded-2xl p-5">
        <h3 className="font-display text-base font-semibold text-[var(--text-primary)] mb-1">
          Original vs corrected
        </h3>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          {result.summary}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-subtle)] p-4">
            <p className="text-xs font-semibold text-[var(--text-muted)] mb-2">
              Original text
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap break-words">
              {original}
            </p>
          </div>
          <div className="rounded-xl border border-[#BFE6D3] dark:border-[#245A40] bg-[#F3FBF7] dark:bg-[#162920] p-4">
            <p className="text-xs font-semibold text-[#187A4D] dark:text-[#57D89E] mb-2">
              Corrected text
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-wrap break-words">
              {result.correctedText}
            </p>
          </div>
        </div>
      </div>

      {result.changes.length > 0 ? (
        <div className="surface-card rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)] mb-3">
            Key improvements
          </h3>
          <ul className="divide-y divide-[var(--border-subtle)]">
            {result.changes.map((change, idx) => (
              <li key={`${change.original}-${idx}`} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="line-through text-[#B5343F] dark:text-[#F07A84] bg-[#FEF2F3] dark:bg-[#311B1E] px-2 py-0.5 rounded-md">
                    {change.original}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  <span className="font-medium text-[#187A4D] dark:text-[#57D89E] bg-[#EEF9F3] dark:bg-[#162B21] px-2 py-0.5 rounded-md">
                    {change.fixed}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-1.5">
                  {change.reason}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
