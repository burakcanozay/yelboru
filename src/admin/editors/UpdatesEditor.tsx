import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, Eye, EyeOff } from 'lucide-react';
import type { AnnouncementItem, SiteData } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminTextarea,
  SectionHeader,
  type AdminLang,
} from '../AdminFields';
import { MediaUploadField } from '../MediaUploadField';
import { countMissingInSlice, fillMissingInSlice } from '../utils/translationAudit';

interface Props {
  draft: SiteData;
  onChange: (next: SiteData) => void;
}

export const UpdatesEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';

  const items = draft.updatesSection.items;

  const missingCounts = countMissingInSlice({
    eyebrow: draft.updatesSection.eyebrow,
    title: draft.updatesSection.title,
    items: items.map((i) => ({ category: i.category, title: i.title, summary: i.summary })),
  });

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      updatesSection: fillMissingInSlice(draft.updatesSection, targetLang),
    });
  };

  const setItems = (nextItems: AnnouncementItem[]) => {
    onChange({
      ...draft,
      updatesSection: {
        ...draft.updatesSection,
        items: nextItems,
      },
    });
  };

  const addAnnouncement = () => {
    const today = new Date().toISOString().slice(0, 10);
    const created: AnnouncementItem = {
      id: `upd-${Date.now()}`,
      date: today,
      category: { tr: 'Duyuru', en: 'Announcement' },
      title: { tr: 'Yeni Güncelleme Başlığı', en: 'New Update Title' },
      summary: {
        tr: 'Test uçuşu, yarışma veya ekip alımı detaylarını buraya yazın.',
        en: 'Write flight test, competition, or recruitment details here.',
      },
      imageUrl: '',
      published: true,
    };
    setItems([created, ...items]);
  };

  const updateItem = (idx: number, patch: Partial<AnnouncementItem>) => {
    setItems(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const moveItem = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(idx, 1);
    copy.splice(target, 0, removed);
    setItems(copy);
  };

  const removeItem = (idx: number) => {
    setItems(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="02 // GÜNCELLEMELER & DUYURULAR"
        title="Saha Haberleri & Ekip İlanları"
        description="Yalnızca 'Yayında' işaretli duyurular ana sitede görünür. Taslakları hazırlayıp istediğiniz an tek tıkla yayına alabilirsiniz."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
        action={
          <AdminButton variant="primary" onClick={addAnnouncement}>
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Duyuru</span>
          </AdminButton>
        }
      />

      {/* Section Title */}
      <div className="grid gap-5 border border-[#d9d0bf]/15 p-5 sm:grid-cols-2">
        <AdminInput
          label={`Bölüm Üst Başlığı (${lang.toUpperCase()})`}
          value={draft.updatesSection.eyebrow[lang]}
          otherLangValue={draft.updatesSection.eyebrow[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              updatesSection: {
                ...draft.updatesSection,
                eyebrow: {
                  ...draft.updatesSection.eyebrow,
                  [lang]: draft.updatesSection.eyebrow[otherLang],
                },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              updatesSection: {
                ...draft.updatesSection,
                eyebrow: { ...draft.updatesSection.eyebrow, [lang]: e.target.value },
              },
            })
          }
        />
        <AdminInput
          label={`Bölüm Başlığı (${lang.toUpperCase()})`}
          value={draft.updatesSection.title[lang]}
          otherLangValue={draft.updatesSection.title[otherLang]}
          otherLangCode={otherLang}
          onCopyOtherLang={() =>
            onChange({
              ...draft,
              updatesSection: {
                ...draft.updatesSection,
                title: {
                  ...draft.updatesSection.title,
                  [lang]: draft.updatesSection.title[otherLang],
                },
              },
            })
          }
          onChange={(e) =>
            onChange({
              ...draft,
              updatesSection: {
                ...draft.updatesSection,
                title: { ...draft.updatesSection.title, [lang]: e.target.value },
              },
            })
          }
        />
      </div>

      {/* Announcements List */}
      <div className="space-y-5">
        {items.length === 0 ? (
          <div className="border border-dashed border-[#d9d0bf]/20 p-10 text-center text-xs uppercase tracking-[0.16em] text-[#d9d0bf]/50">
            Henüz duyuru yok. Yukarıdan &ldquo;Yeni Duyuru&rdquo; ekleyebilirsiniz.
          </div>
        ) : (
          items.map((item, idx) => (
            <div key={item.id} className="space-y-5 border border-[#d9d0bf]/15 bg-[#050505]/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d9d0bf]/12 pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => updateItem(idx, { published: !item.published })}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 border px-3 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                      item.published
                        ? 'border-[#d9d0bf] bg-[#d9d0bf] text-[#000000]'
                        : 'border-[#d9d0bf]/25 text-[#d9d0bf]/55 hover:text-[#ece6db]'
                    }`}
                  >
                    {item.published ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        <span>Yayında</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        <span>Taslak</span>
                      </>
                    )}
                  </button>
                  <span className="font-mono text-xs text-[#d9d0bf]/50">{item.date}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Yukarı Taşı"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label="Aşağı Taşı"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/70 hover:text-[#ece6db] disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label="Duyuruyu Sil"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:border-[#ece6db] hover:text-[#ece6db] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="grid gap-5 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-8">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <AdminInput
                      label="Tarih"
                      type="date"
                      value={item.date}
                      onChange={(e) => updateItem(idx, { date: e.target.value })}
                    />
                    <AdminInput
                      label={`Kategori (${lang.toUpperCase()})`}
                      placeholder={
                        lang === 'tr'
                          ? 'Test Uçuşu / Ekip Alımı / Yarışma'
                          : 'Flight Test / Recruitment'
                      }
                      value={item.category[lang]}
                      otherLangValue={item.category[otherLang]}
                      otherLangCode={otherLang}
                      onCopyOtherLang={() =>
                        updateItem(idx, {
                          category: { ...item.category, [lang]: item.category[otherLang] },
                        })
                      }
                      onChange={(e) =>
                        updateItem(idx, {
                          category: { ...item.category, [lang]: e.target.value },
                        })
                      }
                    />
                  </div>

                  <AdminInput
                    label={`Duyuru Başlığı (${lang.toUpperCase()})`}
                    value={item.title[lang]}
                    otherLangValue={item.title[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      updateItem(idx, {
                        title: { ...item.title, [lang]: item.title[otherLang] },
                      })
                    }
                    onChange={(e) =>
                      updateItem(idx, {
                        title: { ...item.title, [lang]: e.target.value },
                      })
                    }
                  />

                  <AdminTextarea
                    label={`Özet / Metin (${lang.toUpperCase()})`}
                    rows={3}
                    value={item.summary[lang]}
                    otherLangValue={item.summary[otherLang]}
                    otherLangCode={otherLang}
                    onCopyOtherLang={() =>
                      updateItem(idx, {
                        summary: { ...item.summary, [lang]: item.summary[otherLang] },
                      })
                    }
                    onChange={(e) =>
                      updateItem(idx, {
                        summary: { ...item.summary, [lang]: e.target.value },
                      })
                    }
                  />
                </div>

                <div className="lg:col-span-4">
                  <MediaUploadField
                    label="Duyuru Görseli (Opsiyonel)"
                    value={item.imageUrl ?? ''}
                    onChange={(url) => updateItem(idx, { imageUrl: url })}
                    folder="updates"
                    accept="image/*"
                    aspect="16/9"
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
