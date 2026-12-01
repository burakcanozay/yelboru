import React, { useEffect, useRef, useState } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { t } from '../data/siteData';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteDataContext';
import { YelboruLogo } from './YelboruLogo';

interface NavbarProps {
  onSelectSponsorCta: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onSelectSponsorCta }) => {
  const { lang, toggleLang } = useLanguage();
  const { data } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let rafId = 0;

    const updateOnScroll = () => {
      rafId = 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(window.scrollY / docHeight, 0), 1) : 0;
      setScrollProgress(ratio);

      const offsets = data.navNavigation
        .map((item) => {
          const el = document.getElementById(item.id);
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          return { id: item.id, top: rect.top };
        })
        .filter((x): x is { id: string; top: number } => x !== null);

      const current = offsets.filter((x) => x.top <= 170).pop();
      setActiveSection(current ? current.id : '');
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateOnScroll);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    updateOnScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [data.navNavigation]);

  useEffect(() => {
    if (!mobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      ref={headerRef}
      className="pt-safe fixed inset-x-0 top-0 z-50 border-b border-[#d9d0bf]/15 bg-[#000000]/94 backdrop-blur-md"
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Free-Floating Sand Wolf Silhouette + Wordmark */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setMobileOpen(false);
          }}
          className="inline-flex min-h-[44px] items-center touch-manipulation focus:outline-none focus-visible:ring-1 focus-visible:ring-[#d9d0bf]"
          aria-label="Yelbörü Ana Sayfa"
        >
          <YelboruLogo />
        </a>

        {/* Center: Breathing 5-Link Editorial Navigation (Balanced for 1024px Tablets, 13" Laptops & Wide Desktops) */}
        <nav aria-label="Ana Menü" className="hidden lg:flex h-full items-center gap-6 xl:gap-10">
          {data.navNavigation.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(item.id);
                }}
                className={`relative flex h-full shrink-0 items-center text-[11px] font-medium uppercase tracking-[0.16em] xl:tracking-[0.18em] transition-colors duration-200 touch-manipulation ${
                  isActive
                    ? 'text-[#ece6db]'
                    : 'text-[#d9d0bf]/50 hover:text-[#ece6db]'
                }`}
              >
                <span
                  className={
                    isActive
                      ? 'relative inline-block after:absolute after:inset-x-0 after:bottom-[-4px] after:h-px after:bg-[#d9d0bf]'
                      : 'link-hairline'
                  }
                >
                  {t(item.label, lang)}
                </span>
              </a>
            );
          })}
        </nav>

        {/* Right: Quiet TR/EN Switcher + Sharp Cornerless Sponsor CTA */}
        <div className="hidden lg:flex shrink-0 items-center gap-5 xl:gap-6">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex min-h-[44px] items-center px-1 text-[11px] font-medium tracking-[0.16em] text-[#d9d0bf]/45 transition-colors duration-200 hover:text-[#ece6db] cursor-pointer touch-manipulation"
            aria-label="Dil Değiştir / Switch Language"
          >
            <span className={lang === 'tr' ? 'text-[#ece6db]' : ''}>TR</span>
            <span className="mx-1.5 text-[#d9d0bf]/25">/</span>
            <span className={lang === 'en' ? 'text-[#ece6db]' : ''}>EN</span>
          </button>

          <button
            type="button"
            onClick={onSelectSponsorCta}
            className="group inline-flex min-h-[40px] items-center gap-1.5 rounded-none bg-[#d9d0bf] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#000000] transition-colors duration-200 hover:bg-[#ece6db] cursor-pointer touch-manipulation"
          >
            <span>{t(data.navCta, lang)}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:-translate-y-[2px]" />
          </button>
        </div>

        {/* Mobile & Portrait-Tablet Controls (44x44px Touch Targets) */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center px-2 text-xs font-medium tracking-[0.14em] text-[#d9d0bf]/55 touch-manipulation"
            aria-label="Dil Değiştir"
          >
            <span className={lang === 'tr' ? 'text-[#ece6db]' : ''}>TR</span>
            <span className="mx-1 opacity-30">/</span>
            <span className={lang === 'en' ? 'text-[#ece6db]' : ''}>EN</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf] touch-manipulation"
            aria-label={mobileOpen ? 'Menüyü Kapat' : 'Menüyü Aç'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Silent 1px GPU Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-px overflow-hidden"
      >
        <div
          className="h-full w-full origin-left bg-[#d9d0bf]/75 will-change-transform"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      {/* Scrollable Mobile / Tablet Drawer with Safe-Area Bottom Padding */}
      {mobileOpen && (
        <div className="max-h-[calc(100dvh-72px-env(safe-area-inset-top,0px))] overflow-y-auto border-t border-[#d9d0bf]/15 bg-[#000000] px-4 pt-2 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:hidden">
          <nav aria-label="Mobil Menü" className="flex flex-col divide-y divide-[#d9d0bf]/12">
            {data.navNavigation.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`flex min-h-[48px] items-center text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-200 touch-manipulation ${
                    isActive ? 'text-[#ece6db]' : 'text-[#d9d0bf]/60 hover:text-[#ece6db]'
                  }`}
                >
                  {t(item.label, lang)}
                </a>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onSelectSponsorCta();
            }}
            className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-none bg-[#d9d0bf] px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#000000] touch-manipulation"
          >
            <span>{t(data.navCta, lang)}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </header>
  );
};
