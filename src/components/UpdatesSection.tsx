import React, { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { t, type AnnouncementItem } from '../data/siteData';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { ScrollReveal } from './ScrollReveal';

export const UpdatesSection: React.FC = () => {
  const { lang } = useLanguage();
  const { data } = useSiteData();
  const [activeItem, setActiveItem] = useState<AnnouncementItem | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const publishedItems = data.updatesSection.items.filter((item) => item.published);

  useEffect(() => {
    if (!activeItem) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeItem]);

  if (publishedItems.length === 0) return null;

  return (
    <section
      id="guncellemeler"
      className="border-t border-[#d9d0bf]/15 bg-[#000000] py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-4 border-b border-[#d9d0bf]/15 pb-6 sm:flex-row sm:items-end sm:pb-8">
            <div className="min-w-0 max-w-2xl">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#d9d0bf]/50">
                {t(data.updatesSection.eyebrow, lang)}
              </p>
              <h2 className="mt-4 break-words font-display text-[28px] font-medium leading-[1.12] tracking-[-0.03em] text-[#ece6db] sm:text-4xl lg:text-[44px]">
                {t(data.updatesSection.title, lang)}
              </h2>
            </div>

            <span className="font-mono tabular-nums text-[11px] uppercase tracking-[0.18em] text-[#d9d0bf]/45">
              {publishedItems.length < 10 ? `0${publishedItems.length}` : publishedItems.length}{' '}
              {lang === 'tr' ? 'KAYIT' : 'DISPATCHES'}
            </span>
          </div>
        </ScrollReveal>

        <div className="divide-y divide-[#d9d0bf]/15 border-b border-[#d9d0bf]/15">
          {publishedItems.map((item, idx) => {
            const hasImage = Boolean(item.imageUrl?.trim()) && !failedImages[item.id];

            return (
              <ScrollReveal key={item.id} delayMs={idx * 45}>
                <article
                  onClick={() => setActiveItem(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveItem(item);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={t(item.title, lang)}
                  className="group grid cursor-pointer grid-cols-1 items-start gap-4 py-6 transition-colors duration-200 hover:bg-[#d9d0bf]/[0.02] touch-manipulation focus:outline-none focus-visible:ring-1 focus-visible:ring-[#d9d0bf] sm:py-8 lg:grid-cols-12 lg:gap-8"
                >
                  <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:flex-col lg:items-start lg:gap-1.5">
                    <time className="font-mono tabular-nums text-xs text-[#d9d0bf]">
                      {item.date}
                    </time>
                    <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/45">
                      {t(item.category, lang)}
                    </span>
                  </div>

                  <div className={hasImage ? 'min-w-0 lg:col-span-6' : 'min-w-0 lg:col-span-8'}>
                    <h3 className="break-words font-display text-lg font-medium leading-snug tracking-[-0.02em] text-[#ece6db] transition-opacity duration-200 group-hover:opacity-85 sm:text-xl">
                      {t(item.title, lang)}
                    </h3>
                    <p className="mt-2.5 max-w-[58ch] text-[14.5px] leading-[1.68] text-[#d9d0bf]/65">
                      {t(item.summary, lang)}
                    </p>
                  </div>

                  {hasImage && item.imageUrl && (
                    <div className="lg:col-span-2">
                      <div className="aspect-[16/10] w-full overflow-hidden border border-[#d9d0bf]/15 bg-[#050505]">
                        <img
                          src={item.imageUrl}
                          alt={t(item.title, lang)}
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                          }
                          className="media-editorial h-full w-full object-cover"
                        />
                      </div>
                    </div>
                  )}

                  <div className="hidden lg:col-span-1 lg:flex lg:justify-end">
                    <span className="inline-flex h-10 w-10 items-center justify-center text-[#d9d0bf]/45 transition-colors group-hover:text-[#ece6db]">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
                    </span>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {/* Dispatch Detail Modal */}
      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/92 p-3 backdrop-blur-sm sm:p-4"
          onClick={() => setActiveItem(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="update-modal-title"
        >
          <div
            className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto border border-[#d9d0bf]/25 bg-[#000000]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#d9d0bf]/15 bg-[#000000]/95 px-4 py-2.5 backdrop-blur-sm sm:px-6 sm:py-3.5">
              <span className="font-mono tabular-nums text-xs text-[#d9d0bf]/65">
                {activeItem.date} · {t(activeItem.category, lang)}
              </span>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="flex h-11 w-11 shrink-0 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
                aria-label="Kapat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeItem.imageUrl?.trim() && !failedImages[activeItem.id] && (
              <div className="aspect-[16/9] w-full border-b border-[#d9d0bf]/15 bg-[#050505]">
                <img
                  src={activeItem.imageUrl}
                  alt={t(activeItem.title, lang)}
                  decoding="async"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [activeItem.id]: true }))
                  }
                  className="media-editorial-clear h-full w-full object-cover"
                />
              </div>
            )}

            <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] sm:p-8">
              <h3
                id="update-modal-title"
                className="break-words font-display text-xl font-medium leading-snug text-[#ece6db] sm:text-2xl"
              >
                {t(activeItem.title, lang)}
              </h3>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-[1.75] text-[#d9d0bf]/75">
                {t(activeItem.summary, lang)}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
