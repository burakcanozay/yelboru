import React, { useEffect, useRef, useState } from 'react';
import { t, type MetricItem } from '../data/siteData';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { ScrollReveal } from './ScrollReveal';

const MetricCell: React.FC<{
  item: MetricItem;
  index: number;
  start: boolean;
}> = ({ item, index, start }) => {
  const { lang } = useLanguage();
  const [displayValue, setDisplayValue] = useState(item.value);

  useEffect(() => {
    if (!start) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayValue(item.value);
      return;
    }

    const duration = 1100 + index * 120;
    let startTime: number | null = null;
    let rafId = 0;

    setDisplayValue(0);

    const tick = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * item.value));

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [start, item.value, index]);

  const formattedNumber =
    item.prefix && displayValue < 10 ? `${item.prefix}${displayValue}` : `${displayValue}`;

  return (
    <div className="bg-[#000000] px-4 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
      <ScrollReveal delayMs={index * 55}>
        <div className="flex items-baseline gap-1 font-mono tabular-nums">
          <span className="text-4xl font-normal tracking-[-0.04em] text-[#ece6db] sm:text-5xl lg:text-6xl">
            {formattedNumber}
          </span>
          {item.suffix && (
            <span className="text-2xl font-normal text-[#d9d0bf]/55 sm:text-3xl">
              {item.suffix}
            </span>
          )}
        </div>

        <p className="mt-3 break-words text-[10px] font-medium uppercase leading-snug tracking-[0.18em] text-[#d9d0bf]/50 sm:mt-4 sm:text-[11px] sm:tracking-[0.2em]">
          {t(item.label, lang)}
        </p>
      </ScrollReveal>
    </div>
  );
};

export const MetricsBand: React.FC = () => {
  const { data } = useSiteData();
  const ref = useRef<HTMLElement>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="metrikler" ref={ref} className="border-y border-[#d9d0bf]/15 bg-[#000000]">
      <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
        {/* Crisp 2x2 1px Grid on Mobile -> 1x4 on Desktop */}
        <div className="grid grid-cols-2 gap-px bg-[#d9d0bf]/15 lg:grid-cols-4">
          {data.metrics.map((item, idx) => (
            <MetricCell key={item.id} item={item} index={idx} start={triggered} />
          ))}
        </div>
      </div>
    </section>
  );
};
