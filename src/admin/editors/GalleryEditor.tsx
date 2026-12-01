import React, { useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import type { MediaGalleryItem, SiteData } from '../../data/siteData';
import {
  AdminButton,
  AdminInput,
  AdminSelect,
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

export const GalleryEditor: React.FC<Props> = ({ draft, onChange }) => {
  const [lang, setLang] = useState<AdminLang>('tr');
  const otherLang: AdminLang = lang === 'tr' ? 'en' : 'tr';

  const items = draft.gallerySection.items;

  const missingCounts = countMissingInSlice(
    items.map((g) => ({ title: g.title, description: g.description }))
  );

  const handleCopyMissing = (targetLang: AdminLang) => {
    onChange({
      ...draft,
      gallerySection: fillMissingInSlice(draft.gallerySection, targetLang),
    });
  };

  const setItems = (next: MediaGalleryItem[]) => {
    onChange({
      ...draft,
      gallerySection: { ...draft.gallerySection, items: next },
    });
  };

  const addItem = () => {
    const today = new Date().toISOString().slice(0, 10);
    const created: MediaGalleryItem = {
      id: `flt-${Date.now()}`,
      flightCode: 'FLT-NEW // VID',
      type: 'video',
      visualVariant: 'vtol-transition',
      thumbnailUrl: '',
      mediaUrl: '',
      title: { tr: 'Yeni Test Uçuşu Kaydı', en: 'New Flight Test Record' },
      description: {
        tr: 'Test uçuşunun telemetri özeti ve gözlemleri.',
        en: 'Flight test telemetry summary and observations.',
      },
      date: today,
      location: 'Hezarfen Test Sahası',
      duration: '02:00',
      altitude: '120 m AGL',
      wind: '10 kt N',
      aircraft: 'YELBÖRÜ V-03',
    };
    setItems([created, ...items]);
  };

  const updateItem = (idx: number, patch: Partial<MediaGalleryItem>) => {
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

  return (
    <div className="space-y-8">
      <SectionHeader
        eyebrow="07 // TEST UÇUŞLARI & MEDYA GALERİSİ"
        title="Saha Arşivi, Fotoğraf & Video Yönetimi"
        description="Yeni test uçuşu fotoğrafı, MP4 videosu veya YouTube linki ekleyin; tarih, irtifa, rüzgar ve konum bilgilerini düzenleyin."
        lang={lang}
        onLangChange={setLang}
        missingCounts={missingCounts}
        onCopyMissing={handleCopyMissing}
        action={
          <AdminButton variant="primary" onClick={addItem}>
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni Kayıt Ekle</span>
          </AdminButton>
        }
      />

      <div className="space-y-5">
        {items.map((item, idx) => (
          <div key={item.id} className="space-y-5 border border-[#d9d0bf]/15 bg-[#050505]/50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d9d0bf]/12 pb-3">
              <div className="flex items-center gap-3">
                <span className="border border-[#d9d0bf]/25 px-2 py-0.5 font-mono text-[10px] uppercase text-[#d9d0bf]">
                  {item.type === 'video' ? 'VİDEO' : 'FOTOĞRAF'}
                </span>
                <span className="font-mono text-xs text-[#d9d0bf]/55">
                  {item.aircraft} · {item.date}
                </span>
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
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  aria-label="Kaydı Sil"
                  className="inline-flex h-9 w-9 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf]/60 hover:text-[#ece6db] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-5">
                <MediaUploadField
                  label="Kapak Görseli (Thumbnail)"
                  value={item.thumbnailUrl ?? ''}
                  onChange={(url) => updateItem(idx, { thumbnailUrl: url })}
                  folder="gallery"
                  accept="image/*"
                  aspect="16/9"
                />

                <MediaUploadField
                  label={
                    item.type === 'video'
                      ? 'Video (MP4 Yükle veya YouTube URL Yapıştır)'
                      : 'Yüksek Çözünürlüklü Fotoğraf'
                  }
                  value={item.mediaUrl ?? ''}
                  onChange={(url) => updateItem(idx, { mediaUrl: url })}
                  folder="gallery"
                  accept={item.type === 'video' ? 'video/mp4,video/webm' : 'image/*'}
                  aspect="16/9"
                  placeholder={
                    item.type === 'video'
                      ? 'https://youtu.be/... veya MP4 yükleyin'
                      : 'https://... veya fotoğraf yükleyin'
                  }
                />
              </div>

              <div className="space-y-4 lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-3">
                  <AdminSelect
                    label="Medya Türü"
                    value={item.type}
                    onChange={(e) =>
                      updateItem(idx, { type: e.target.value as 'video' | 'photo' })
                    }
                  >
                    <option value="video" className="bg-[#000000]">
                      Video
                    </option>
                    <option value="photo" className="bg-[#000000]">
                      Fotoğraf
                    </option>
                  </AdminSelect>

                  <AdminInput
                    label="Tarih"
                    type="date"
                    value={item.date}
                    onChange={(e) => updateItem(idx, { date: e.target.value })}
                  />

                  <AdminInput
                    label="Araç"
                    value={item.aircraft}
                    onChange={(e) => updateItem(idx, { aircraft: e.target.value })}
                  />
                </div>

                <AdminInput
                  label={`Başlık (${lang.toUpperCase()})`}
                  value={item.title[lang]}
                  otherLangValue={item.title[otherLang]}
                  otherLangCode={otherLang}
                  onCopyOtherLang={() =>
                    updateItem(idx, { title: { ...item.title, [lang]: item.title[otherLang] } })
                  }
                  onChange={(e) =>
                    updateItem(idx, { title: { ...item.title, [lang]: e.target.value } })
                  }
                />

                <AdminTextarea
                  label={`Açıklama (${lang.toUpperCase()})`}
                  rows={3}
                  value={item.description[lang]}
                  otherLangValue={item.description[otherLang]}
                  otherLangCode={otherLang}
                  onCopyOtherLang={() =>
                    updateItem(idx, {
                      description: { ...item.description, [lang]: item.description[otherLang] },
                    })
                  }
                  onChange={(e) =>
                    updateItem(idx, {
                      description: { ...item.description, [lang]: e.target.value },
                    })
                  }
                />

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <AdminInput
                    label="Konum / Saha"
                    value={item.location}
                    onChange={(e) => updateItem(idx, { location: e.target.value })}
                  />
                  <AdminInput
                    label="İrtifa"
                    placeholder="145 m AGL"
                    value={item.altitude}
                    onChange={(e) => updateItem(idx, { altitude: e.target.value })}
                  />
                  <AdminInput
                    label="Rüzgar / Koşul"
                    placeholder="18 kt NW"
                    value={item.wind}
                    onChange={(e) => updateItem(idx, { wind: e.target.value })}
                  />
                  <AdminInput
                    label="Süre (Video)"
                    placeholder="02:48"
                    value={item.duration ?? ''}
                    onChange={(e) => updateItem(idx, { duration: e.target.value })}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
