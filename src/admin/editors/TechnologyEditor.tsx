import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, X } from 'lucide-react';
import type { SiteData, TechDomain } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminTextarea,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import {
  countMissingInSlice,
  fillMissingInSlice,
} from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
}

export const TechnologyEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const [tagDrafts, setTagDrafts] = useState<Record<string, string>>({});

  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';
  const domains = draft.technologySection.domains;

  const missingCounts = countMissingInSlice({
    title: draft.technologySection.title,
    domains: domains.map((d) => ({
      title: d.title,
      description: d.description,
      metrics: d.metrics.map((m) => m.label),
    })),
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    const nextSection = fillMissingInSlice(draft.technologySection, targetLang);
    onChange({ ...draft, technologySection: nextSection });
  };

  const setDomains = (next: TechDomain[]) => {
    onChange({
      ...draft,
      technologySection: {
        ...draft.technologySection,
        domains: next,
      },
    });
  };

  const addDomain = () => {
    const num = String(domains.length + 1).padStart(2, '0');
    const created: TechDomain = {
      id: `tech-${Date.now()}`,
      code: `ENG-${num} // NEW`,
      icon: 'cpu',
      accent: 'cyan',
      spanClass: 'lg:col-span-6',
      title: { tr: 'Yeni Mühendislik Alanı', en: 'New Engineering Discipline' },
      subtitle: { tr: 'Alt başlık', en: 'Subtitle' },
      description: {
        tr: 'Bu disiplindeki tasarım, analiz ve saha doğrulama süreçlerini buraya yazın.',
        en: 'Describe the design, simulation, and field validation processes for this discipline.',
      },
      tags: ['CAD / CAE', 'Test & Doğrulama'],
      metrics: [
        { label: { tr: 'Performans Metriği', en: 'Performance Metric' }, value: '100%' },
      ],
    };
    setDomains([...domains, created]);
  };

  const updateDomain = (idx: number, patch: Partial<TechDomain>) => {
    setDomains(domains.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const moveDomain = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= domains.length) return;
    const copy = [...domains];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setDomains(copy);
  };

  const removeDomain = (idx: number) => {
    setDomains(domains.filter((_, i) => i !== idx));
  };

  const addTagsToDomain = (idx: number, domainId: string) => {
    const raw = (tagDrafts[domainId] ?? '').trim();
    if (!raw) return;
    const incoming = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;

    const existing = domains[idx].tags;
    const merged = [...existing, ...incoming.filter((t) => !existing.includes(t))];
    updateDomain(idx, { tags: merged });
    setTagDrafts((prev) => ({ ...prev, [domainId]: '' }));
  };

  const removeTagFromDomain = (domainIdx: number, tagIdx: number) => {
    updateDomain(domainIdx, {
      tags: domains[domainIdx].tags.filter((_, i) => i !== tagIdx),
    });
  };

  const addMetricToDomain = (domainIdx: number) => {
    updateDomain(domainIdx, {
      metrics: [
        ...domains[domainIdx].metrics,
        { label: { tr: 'Yeni Metrik', en: 'New Metric' }, value: '0' },
      ],
    });
  };

  const updateDomainMetric = (
    domainIdx: number,
    metricIdx: number,
    patch: { value?: string; label?: { tr: string; en: string } }
  ) => {
    const nextMetrics = domains[domainIdx].metrics.map((m, i) =>
      i === metricIdx ? { ...m, ...patch } : m
    );
    updateDomain(domainIdx, { metrics: nextMetrics });
  };

  const removeDomainMetric = (domainIdx: number, metricIdx: number) => {
    updateDomain(domainIdx, {
      metrics: domains[domainIdx].metrics.filter((_, i) => i !== metricIdx),
    });
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="04 // TEKNOLOJİ & MÜHENDİSLİK"
        title="Mühendislik Disiplinleri & Performans Metrikleri"
        description="Ana sitedeki akordeon disiplin listesini, teknik etiketleri ve sayısal doğrulama metriklerini TR / EN olarak düzenleyin."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
        action={
          <AdminButton variant="primary" onClick={addDomain}>
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Disiplin Ekle</span>
          </AdminButton>
        }
      />

      {/* Section Title */}
      <div className="border border-[#d9d0bf]/15 p-5">
        <AdminInput
          label={`Bölüm Başlığı (${lang.toUpperCase()})`}
          value={draft.technologySection.title[lang]}
          otherLangValue={draft.technologySection.title[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              technologySection: {
                ...draft.technologySection,
                title: {
                  ...draft.technologySection.title,
                  [lang]: draft.technologySection.title[otherLang],
                },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              technologySection: {
                ...draft.technologySection,
                title: { ...draft.technologySection.title, [lang]: e.target.value },
              },
            })
          }
        />
      </div>

      {/* Domains List */}
      <div className="space-y-5">
        {domains.length === 0 ? (
          <div className="border border-dashed border-[#d9d0bf]/20 p-10 text-center text-xs uppercase tracking-[0.16em] text-[#d9d0bf]/45">
            Henüz mühendislik alanı eklenmedi. Yukarıdan &ldquo;Yeni Disiplin Ekle&rdquo; butonunu kullanın.
          </div>
        ) : (
          domains.map((domain, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            return (
              <div
                key={domain.id}
                className="space-y-5 border border-[#d9d0bf]/15 bg-[#050505]/50 p-5"
              >
                {/* Header Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d9d0bf]/12 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[#d9d0bf]">{num}</span>
                    <span className="font-display text-base font-medium text-[#ece6db]">
                      {domain.title[lang] || domain.title[otherLang] || 'İsimsiz Disiplin'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveDomain(idx, -1)}
                      disabled={idx === 0}
                      aria-label="Yukarı Taşı"
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveDomain(idx, 1)}
                      disabled={idx === domains.length - 1}
                      aria-label="Aşağı Taşı"
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeDomain(idx)}
                      aria-label="Disiplini Sil"
                      className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:border-[#ece6db] hover:text-[#ece6db] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="space-y-4">
                  <AdminInput
                    label={`Disiplin Başlığı (${lang.toUpperCase()})`}
                    value={domain.title[lang]}
                    otherLangValue={domain.title[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      updateDomain(idx, {
                        title: { ...domain.title, [lang]: domain.title[otherLang] },
                      })
                    }
                    onChange={(e) =>
                      updateDomain(idx, {
                        title: { ...domain.title, [lang]: e.target.value },
                      })
                    }
                  />

                  <AdminTextarea
                    label={`Açıklama (${lang.toUpperCase()})`}
                    rows={3}
                    value={domain.description[lang]}
                    otherLangValue={domain.description[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      updateDomain(idx, {
                        description: {
                          ...domain.description,
                          [lang]: domain.description[otherLang],
                        },
                      })
                    }
                    onChange={(e) =>
                      updateDomain(idx, {
                        description: { ...domain.description, [lang]: e.target.value },
                      })
                    }
                  />
                </div>

                {/* Technical Tags */}
                <div className="space-y-3 border-t border-[#d9d0bf]/12 pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/60">
                      Teknik Etiketler ({domain.tags.length})
                    </span>
                    <span className="font-mono text-[10px] text-[#d9d0bf]/40">
                      Virgülle ayırıp birden fazla ekleyebilirsiniz
                    </span>
                  </div>

                  {domain.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {domain.tags.map((tag, tagIdx) => (
                        <span
                          key={`${tag}-${tagIdx}`}
                          className="inline-flex items-center gap-1.5 border border-[#d9d0bf]/25 bg-[#000000] px-2.5 py-1.5 font-mono text-[11px] text-[#ece6db]"
                        >
                          <span>{tag}</span>
                          <button
                            type="button"
                            onClick={() => removeTagFromDomain(idx, tagIdx)}
                            aria-label={`${tag} etiketini sil`}
                            className="text-[#d9d0bf]/55 hover:text-[#ece6db] cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="flex-1">
                      <AdminInput
                        placeholder="Örn: ANSYS Fluent, ROS 2, Altium PCB"
                        value={tagDrafts[domain.id] ?? ''}
                        onChange={(e) =>
                          setTagDrafts((prev) => ({ ...prev, [domain.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTagsToDomain(idx, domain.id);
                          }
                        }}
                      />
                    </div>
                    <AdminButton
                      onClick={() => addTagsToDomain(idx, domain.id)}
                      className="min-h-[44px]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Etiket Ekle</span>
                    </AdminButton>
                  </div>
                </div>

                {/* Numeric Performance Metrics */}
                <div className="space-y-3 border-t border-[#d9d0bf]/12 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/60">
                      Performans Metrikleri ({domain.metrics.length})
                    </span>
                    <AdminButton onClick={() => addMetricToDomain(idx)}>
                      <Plus className="h-3.5 w-3.5" />
                      <span>Metrik Ekle</span>
                    </AdminButton>
                  </div>

                  <div className="space-y-2.5">
                    {domain.metrics.map((metric, mIdx) => (
                      <div
                        key={mIdx}
                        className="grid gap-3 border border-[#d9d0bf]/12 bg-[#000000] p-3 sm:grid-cols-12 sm:items-end"
                      >
                        <div className="sm:col-span-4">
                          <AdminInput
                            label="Değer"
                            placeholder="Örn: 400 Hz / 16.4:1"
                            value={metric.value}
                            onChange={(e) =>
                              updateDomainMetric(idx, mIdx, { value: e.target.value })
                            }
                          />
                        </div>
                        <div className="sm:col-span-7">
                          <AdminInput
                            label={`Etiket (${lang.toUpperCase()})`}
                            value={metric.label[lang]}
                            otherLangValue={metric.label[otherLang]}
                            otherLangCode={otherLang}
                            onCopyOtherLang={() =>
                              updateDomainMetric(idx, mIdx, {
                                label: { ...metric.label, [lang]: metric.label[otherLang] },
                              })
                            }
                            onChange={(e) =>
                              updateDomainMetric(idx, mIdx, {
                                label: { ...metric.label, [lang]: e.target.value },
                              })
                            }
                          />
                        </div>
                        <div className="flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => removeDomainMetric(idx, mIdx)}
                            aria-label="Metriği Sil"
                            className="inline-flex h-[44px] w-[44px] items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
