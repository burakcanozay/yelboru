import React from 'react';
import { Copy } from 'lucide-react';

export type AdminLang = 'tr' | 'en';

export interface LangMissingCounts {
  tr: number;
  en: number;
}

export const LangTabs: React.FC<{
  lang: AdminLang;
  onChange: (lang: AdminLang) => void;
  missingCounts?: LangMissingCounts;
  onCopyMissing?: (targetLang: AdminLang) => void;
}> = ({ lang, onChange, missingCounts, onCopyMissing }) => {
  const activeMissing = missingCounts ? missingCounts[lang] : 0;
  const sourceLabel = lang === 'tr' ? 'EN' : 'TR';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="tablist"
        aria-label="Dil Sekmesi"
        className="inline-flex border border-[#d9d0bf]/25 bg-[#000000]"
      >
        {(['tr', 'en'] as const).map((code) => {
          const active = lang === code;
          const missing = missingCounts ? missingCounts[code] : 0;
          return (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(code)}
              className={`inline-flex min-h-[38px] min-w-[56px] items-center justify-center gap-1.5 px-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer touch-manipulation ${
                active
                  ? 'bg-[#d9d0bf] text-[#000000]'
                  : 'text-[#d9d0bf]/60 hover:text-[#ece6db]'
              }`}
            >
              <span>{code.toUpperCase()}</span>
              {missing > 0 && (
                <span
                  title={`${missing} eksik ${code.toUpperCase()} alanı`}
                  className={`px-1 py-px font-mono text-[9.5px] leading-tight ${
                    active
                      ? 'bg-[#000000] text-[#ece6db]'
                      : 'border border-[#d9d0bf]/45 text-[#ece6db]'
                  }`}
                >
                  {missing}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {onCopyMissing && activeMissing > 0 && (
        <button
          type="button"
          onClick={() => onCopyMissing(lang)}
          title={`Boş ${lang.toUpperCase()} alanlarını ${sourceLabel} dilinden tek tıkla doldur`}
          className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#d9d0bf]/35 bg-[#050505] px-3 text-[10.5px] font-medium uppercase tracking-[0.14em] text-[#ece6db] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
        >
          <Copy className="h-3 w-3" />
          <span>
            {sourceLabel}&apos;den Doldur ({activeMissing})
          </span>
        </button>
      )}
    </div>
  );
};

export const SectionHeader: React.FC<{
  eyebrow: string;
  title: string;
  description?: string;
  lang?: AdminLang;
  onLangChange?: (lang: AdminLang) => void;
  missingCounts?: LangMissingCounts;
  onCopyMissing?: (targetLang: AdminLang) => void;
  action?: React.ReactNode;
}> = ({
  eyebrow,
  title,
  description,
  lang,
  onLangChange,
  missingCounts,
  onCopyMissing,
  action,
}) => (
  <div className="flex flex-col gap-4 border-b border-[#d9d0bf]/15 pb-6 sm:flex-row sm:items-end sm:justify-between">
    <div className="min-w-0">
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d9d0bf]/50">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-[#ece6db] sm:text-3xl">
        {title}
      </h2>
      {description && (
        <p className="mt-2 max-w-[60ch] text-xs leading-relaxed text-[#d9d0bf]/60 sm:text-sm">
          {description}
        </p>
      )}
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-3">
      {lang && onLangChange && (
        <LangTabs
          lang={lang}
          onChange={onLangChange}
          missingCounts={missingCounts}
          onCopyMissing={onCopyMissing}
        />
      )}
      {action}
    </div>
  </div>
);

export const FieldLabel: React.FC<{
  label: string;
  hint?: string;
  htmlFor?: string;
  copyActionLabel?: string;
  onCopyAction?: () => void;
}> = ({ label, hint, htmlFor, copyActionLabel, onCopyAction }) => (
  <div className="mb-1.5 flex items-baseline justify-between gap-2">
    <label
      htmlFor={htmlFor}
      className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/60"
    >
      {label}
    </label>
    <div className="flex items-center gap-2">
      {copyActionLabel && onCopyAction && (
        <button
          type="button"
          onClick={onCopyAction}
          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.12em] text-[#ece6db] underline decoration-[#d9d0bf]/45 underline-offset-4 transition-colors hover:decoration-[#ece6db] cursor-pointer"
        >
          <Copy className="h-2.5 w-2.5" />
          <span>{copyActionLabel}</span>
        </button>
      )}
      {hint && <span className="font-mono text-[10px] text-[#d9d0bf]/40">{hint}</span>}
    </div>
  </div>
);

export const AdminInput: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
    hint?: string;
    otherLangValue?: string;
    otherLangCode?: AdminLang;
    onCopyOtherLang?: () => void;
  }
> = ({
  label,
  hint,
  otherLangValue,
  otherLangCode,
  onCopyOtherLang,
  className = '',
  id,
  value,
  ...props
}) => {
  const isEmpty = typeof value === 'string' && value.trim().length === 0;
  const canCopy = Boolean(isEmpty && otherLangValue?.trim() && onCopyOtherLang);

  return (
    <div className="min-w-0">
      {label && (
        <FieldLabel
          label={label}
          hint={hint}
          htmlFor={id}
          copyActionLabel={
            canCopy
              ? `${(otherLangCode ?? 'tr').toUpperCase()}'den Kopyala`
              : undefined
          }
          onCopyAction={canCopy ? onCopyOtherLang : undefined}
        />
      )}
      <input
        id={id}
        value={value}
        {...props}
        className={`min-h-[44px] w-full rounded-none border bg-[#050505] px-3.5 py-2.5 text-base text-[#ece6db] placeholder-[#d9d0bf]/30 transition-colors focus:border-[#d9d0bf] focus:outline-none sm:text-sm ${
          canCopy ? 'border-[#d9d0bf]/45' : 'border-[#d9d0bf]/20'
        } ${className}`}
      />
    </div>
  );
};

export const AdminTextarea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    label?: string;
    hint?: string;
    otherLangValue?: string;
    otherLangCode?: AdminLang;
    onCopyOtherLang?: () => void;
  }
> = ({
  label,
  hint,
  otherLangValue,
  otherLangCode,
  onCopyOtherLang,
  className = '',
  id,
  value,
  ...props
}) => {
  const isEmpty = typeof value === 'string' && value.trim().length === 0;
  const canCopy = Boolean(isEmpty && otherLangValue?.trim() && onCopyOtherLang);

  return (
    <div className="min-w-0">
      {label && (
        <FieldLabel
          label={label}
          hint={hint}
          htmlFor={id}
          copyActionLabel={
            canCopy
              ? `${(otherLangCode ?? 'tr').toUpperCase()}'den Kopyala`
              : undefined
          }
          onCopyAction={canCopy ? onCopyOtherLang : undefined}
        />
      )}
      <textarea
        id={id}
        value={value}
        {...props}
        className={`w-full rounded-none border bg-[#050505] px-3.5 py-2.5 text-base leading-relaxed text-[#ece6db] placeholder-[#d9d0bf]/30 transition-colors focus:border-[#d9d0bf] focus:outline-none sm:text-sm ${
          canCopy ? 'border-[#d9d0bf]/45' : 'border-[#d9d0bf]/20'
        } ${className}`}
      />
    </div>
  );
};

export const AdminSelect: React.FC<
  React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string }
> = ({ label, hint, className = '', id, children, ...props }) => (
  <div className="min-w-0">
    {label && <FieldLabel label={label} hint={hint} htmlFor={id} />}
    <select
      id={id}
      {...props}
      className={`min-h-[44px] w-full rounded-none border border-[#d9d0bf]/20 bg-[#050505] px-3.5 py-2.5 text-base text-[#ece6db] transition-colors focus:border-[#d9d0bf] focus:outline-none sm:text-sm ${className}`}
    >
      {children}
    </select>
  </div>
);

export const AdminButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'danger';
  }
> = ({ variant = 'secondary', className = '', ...props }) => {
  const styles =
    variant === 'primary'
      ? 'bg-[#d9d0bf] text-[#000000] hover:bg-[#ece6db] font-semibold'
      : variant === 'danger'
        ? 'border border-[#d9d0bf]/25 text-[#d9d0bf]/75 hover:border-[#ece6db] hover:text-[#ece6db]'
        : 'border border-[#d9d0bf]/25 text-[#ece6db] hover:bg-[#d9d0bf] hover:text-[#000000]';

  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-none px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors disabled:opacity-45 cursor-pointer touch-manipulation ${styles} ${className}`}
    />
  );
};
