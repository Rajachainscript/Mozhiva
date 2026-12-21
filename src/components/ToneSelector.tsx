interface ToneSelectorProps {
  options: readonly string[];
  value: string;
  onChange: (next: string) => void;
  label?: string;
}

export function ToneSelector({ options, value, onChange, label }: ToneSelectorProps) {
  return (
    <div>
      {label ? (
        <span className="block text-sm font-medium text-[var(--text-primary)] mb-2.5">
          {label}
        </span>
      ) : null}
      <div className="flex flex-wrap gap-2" role="group" aria-label={label || 'Select tone'}>
        {options.map((option) => {
          const active = value === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onChange(option)}
              aria-pressed={active}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                active
                  ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white'
                  : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--surface-tint-soft)] hover:text-[var(--text-primary)]'
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
