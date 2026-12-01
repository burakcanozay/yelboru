import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Megaphone,
  BookOpen,
  Cpu,
  Users,
  Plane,
  Film,
  Handshake,
  Mail,
  Save,
  RotateCcw,
  Download,
  Upload,
  ExternalLink,
  LogOut,
  Menu,
  X,
  FileCode2,
  Check,
  AlertCircle,
  Lock,
} from 'lucide-react';
import type { Session } from '@supabase/supabase-js';
import type { ContactMessage, SiteData } from '../data/siteData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { mergeSiteData, useSiteData } from '../context/SiteDataContext';
import { YelboruLogo } from '../components/YelboruLogo';
import { HeroMetricsEditor } from './editors/HeroMetricsEditor';
import { UpdatesEditor } from './editors/UpdatesEditor';
import { AboutEditor } from './editors/AboutEditor';
import { TechnologyEditor } from './editors/TechnologyEditor';
import { TeamEditor } from './editors/TeamEditor';
import { ProjectsEditor } from './editors/ProjectsEditor';
import { GalleryEditor } from './editors/GalleryEditor';
import { SponsorsEditor } from './editors/SponsorsEditor';
import { ContactMessagesEditor } from './editors/ContactMessagesEditor';
import {
  auditSiteTranslations,
  formatMissingBadge,
  type AdminModuleKey,
} from './utils/translationAudit';

type AdminTab = AdminModuleKey;
type PendingLeaveAction = 'site' | 'logout' | null;

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const AdminApp: React.FC = () => {
  const {
    data,
    storageMode,
    saveSiteData,
    fetchContactMessages,
    toggleMessageRead,
    deleteContactMessage,
  } = useSiteData();

  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(isSupabaseConfigured);
  const [localPreviewAuthorized, setLocalPreviewAuthorized] = useState<boolean>(false);

  // Login form state (only used when Supabase Auth is active)
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Workspace editor state
  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [draft, setDraft] = useState<SiteData>(() => structuredClone(data));
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingLeave, setPendingLeave] = useState<PendingLeaveAction>(null);

  // Inbox state
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const jsonImportRef = useRef<HTMLInputElement>(null);

  const baselineJson = useMemo(() => JSON.stringify(data), [data]);
  const draftJson = useMemo(() => JSON.stringify(draft), [draft]);
  const hasUnsavedChanges = baselineJson !== draftJson;
  const initializedFromServerRef = useRef(false);

  const translationAudit = useMemo(() => auditSiteTranslations(draft), [draft]);

  useEffect(() => {
    if (!initializedFromServerRef.current) {
      setDraft(structuredClone(data));
      initializedFromServerRef.current = true;
    }
  }, [data]);

  // Supabase Auth session listener
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthChecking(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data: sessionData }) => {
      if (!mounted) return;
      setSession(sessionData.session);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const isAuthorized = isSupabaseConfigured ? Boolean(session) : localPreviewAuthorized;

  const showToast = useCallback((type: 'ok' | 'err', text: string) => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  }, []);

  const handlePublish = useCallback(async (): Promise<boolean> => {
    setSaving(true);
    const result = await saveSiteData(draft);
    setSaving(false);

    if (result.ok) {
      showToast(
        'ok',
        storageMode === 'supabase'
          ? 'Değişiklikler Supabase veritabanında yayınlandı.'
          : 'Değişiklikler yerel önizleme deposuna kaydedildi.'
      );
      return true;
    }
    showToast('err', result.error || 'Yayınlama sırasında hata oluştu.');
    return false;
  }, [draft, saveSiteData, showToast, storageMode]);

  const handleRevertDraft = useCallback(() => {
    setDraft(structuredClone(data));
    showToast('ok', 'Kaydedilmemiş değişiklikler geri alındı.');
  }, [data, showToast]);

  // Browser close / reload guard when unsaved changes exist
  useEffect(() => {
    if (!isAuthorized || !hasUnsavedChanges) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isAuthorized, hasUnsavedChanges]);

  // Ctrl+S / Cmd+S quick publish shortcut
  useEffect(() => {
    if (!isAuthorized) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (hasUnsavedChanges && !saving) {
          void handlePublish();
        } else if (!hasUnsavedChanges) {
          showToast('ok', 'Tüm değişiklikler zaten yayında.');
        }
      } else if (e.key === 'Escape' && pendingLeave) {
        setPendingLeave(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAuthorized, hasUnsavedChanges, saving, handlePublish, showToast, pendingLeave]);

  const loadMessages = useCallback(async () => {
    setLoadingMessages(true);
    try {
      const list = await fetchContactMessages();
      setMessages(list);
    } finally {
      setLoadingMessages(false);
    }
  }, [fetchContactMessages]);

  useEffect(() => {
    if (isAuthorized) {
      void loadMessages();
    }
  }, [isAuthorized, loadMessages]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || loginLoading) return;
    setLoginLoading(true);
    setLoginError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });

    if (error) {
      setLoginError('Giriş başarısız: E-posta veya şifre hatalı.');
    }
    setLoginLoading(false);
  };

  const executeLogout = async () => {
    setPendingLeave(null);
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setSession(null);
    } else {
      setLocalPreviewAuthorized(false);
    }
  };

  const executeGoToSite = () => {
    setPendingLeave(null);
    window.location.hash = '';
  };

  const requestGoToSite = () => {
    if (isAuthorized && hasUnsavedChanges) {
      setPendingLeave('site');
      return;
    }
    executeGoToSite();
  };

  const requestLogout = () => {
    if (hasUnsavedChanges) {
      setPendingLeave('logout');
      return;
    }
    void executeLogout();
  };

  const handleConfirmPublishAndLeave = async () => {
    const action = pendingLeave;
    const ok = await handlePublish();
    if (!ok) return;
    if (action === 'site') {
      executeGoToSite();
    } else if (action === 'logout') {
      await executeLogout();
    }
  };

  const handleConfirmDiscardAndLeave = async () => {
    const action = pendingLeave;
    setDraft(structuredClone(data));
    if (action === 'site') {
      executeGoToSite();
    } else if (action === 'logout') {
      await executeLogout();
    }
  };

  const handleDownloadJson = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    downloadTextFile(
      `yelboru-site-yedek-${dateStamp}.json`,
      JSON.stringify(draft, null, 2),
      'application/json;charset=utf-8'
    );
    showToast('ok', 'JSON yedek dosyası indirildi.');
  };

  const handleDownloadTs = () => {
    const tsContent = `// YELBÖRÜ Admin Panelinden Dışa Aktarılan siteData.ts (${new Date().toISOString()})\n// Bu dosyayı src/data/siteData.ts içindeki \`export const siteData = ...\` bölümüyle değiştirebilirsiniz.\n\nexport const exportedSiteData = ${JSON.stringify(draft, null, 2)};\n`;
    downloadTextFile('yelboru-siteData-export.ts', tsContent, 'text/typescript;charset=utf-8');
    showToast('ok', 'TypeScript veri yedeği indirildi.');
  };

  const handleImportJson = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const merged = mergeSiteData(parsed);
      setDraft(merged);
      showToast(
        'ok',
        'JSON yedeği yüklendi. Canlıya almak için "Değişiklikleri Yayınla" butonuna basın.'
      );
    } catch {
      showToast('err', 'Geçersiz JSON dosyası.');
    }
  };

  const handleToggleMessageRead = async (id: string, read: boolean) => {
    const ok = await toggleMessageRead(id, read);
    if (ok) {
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)));
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const ok = await deleteContactMessage(id);
    if (ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#000000] font-mono text-xs uppercase tracking-[0.2em] text-[#d9d0bf]/60">
        OTURUM DOĞRULANIYOR...
      </div>
    );
  }

  // Unauthorized Gate: Minimalist #000000 & #d9d0bf Login Screen
  if (!isAuthorized) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#000000] px-4 py-12 text-[#d9d0bf]">
        <div className="w-full max-w-md border border-[#d9d0bf]/20 bg-[#050505] p-7 sm:p-10">
          <div className="flex items-center justify-between border-b border-[#d9d0bf]/15 pb-6">
            <YelboruLogo />
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-[#d9d0bf]/55">
              <Lock className="h-3 w-3" />
              ADMIN
            </span>
          </div>

          <div className="mt-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d9d0bf]/50">
              YÖNETİM PANELİ GİRİŞİ
            </p>
            <h1 className="mt-2 font-display text-2xl font-medium text-[#ece6db]">
              Yelbörü İçerik Kontrol Merkezi
            </h1>
          </div>

          {isSupabaseConfigured ? (
            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/55"
                >
                  E-Posta
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="mt-2 min-h-[44px] w-full rounded-none border border-[#d9d0bf]/25 bg-[#000000] px-3.5 py-2.5 text-base text-[#ece6db] focus:border-[#d9d0bf] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-[10.5px] font-medium uppercase tracking-[0.18em] text-[#d9d0bf]/55"
                >
                  Şifre
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="mt-2 min-h-[44px] w-full rounded-none border border-[#d9d0bf]/25 bg-[#000000] px-3.5 py-2.5 text-base text-[#ece6db] focus:border-[#d9d0bf] focus:outline-none sm:text-sm"
                />
              </div>

              {loginError && (
                <p className="border border-[#d9d0bf]/35 bg-[#d9d0bf]/5 px-3.5 py-2.5 text-xs text-[#ece6db]">
                  {loginError}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="flex min-h-[48px] w-full items-center justify-center rounded-none bg-[#d9d0bf] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] transition-colors hover:bg-[#ece6db] disabled:opacity-50 cursor-pointer"
              >
                {loginLoading ? 'Doğrulanıyor...' : 'Giriş Yap'}
              </button>
            </form>
          ) : (
            <div className="mt-7 space-y-5">
              <div className="border border-[#d9d0bf]/20 bg-[#000000] p-4 text-xs leading-relaxed text-[#d9d0bf]/75">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#ece6db]">
                  YEREL ÖNİZLEME MODU
                </p>
                <p className="mt-2">
                  Supabase ortam değişkenleri (<code className="text-[#ece6db]">VITE_SUPABASE_URL</code>,{' '}
                  <code className="text-[#ece6db]">VITE_SUPABASE_ANON_KEY</code>) henüz tanımlı değil.
                  Şu an paneli tarayıcı deposu + JSON/TS yedekleme ile test edebilir; canlı çoklu cihaz
                  senkronizasyonu ve güvenli şifreli giriş için <code className="text-[#ece6db]">supabase/schema.sql</code>{' '}
                  dosyasını çalıştırıp <code className="text-[#ece6db]">.env</code> dosyasını doldurabilirsiniz.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setLocalPreviewAuthorized(true)}
                className="flex min-h-[48px] w-full items-center justify-center rounded-none bg-[#d9d0bf] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#000000] transition-colors hover:bg-[#ece6db] cursor-pointer"
              >
                Yerel Önizleme Modu ile Giriş Yap
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={executeGoToSite}
            className="mt-6 inline-flex min-h-[40px] items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#d9d0bf]/55 hover:text-[#ece6db] cursor-pointer"
          >
            ← Siteye Dön
          </button>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => !m.read).length;

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
  }[] = [
    { id: 'hero', label: 'Genel & Hero', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'updates',
      label: 'Güncellemeler',
      icon: <Megaphone className="h-4 w-4" />,
      badge: draft.updatesSection.items.length,
    },
    { id: 'about', label: 'Hakkımızda & Kronoloji', icon: <BookOpen className="h-4 w-4" /> },
    {
      id: 'technology',
      label: 'Teknoloji & Mühendislik',
      icon: <Cpu className="h-4 w-4" />,
      badge: draft.technologySection.domains.length,
    },
    {
      id: 'team',
      label: 'Ekip & Alt Takımlar',
      icon: <Users className="h-4 w-4" />,
      badge: draft.teamSection.members.length,
    },
    {
      id: 'projects',
      label: 'VTOL & Projeler',
      icon: <Plane className="h-4 w-4" />,
      badge: draft.aircraft.length,
    },
    {
      id: 'gallery',
      label: 'Test Uçuşları & Galeri',
      icon: <Film className="h-4 w-4" />,
      badge: draft.gallerySection.items.length,
    },
    {
      id: 'sponsors',
      label: 'Sponsorlar & PDF',
      icon: <Handshake className="h-4 w-4" />,
      badge: draft.sponsorsSection.sponsors.length,
    },
    {
      id: 'contact',
      label: 'İletişim & Mesajlar',
      icon: <Mail className="h-4 w-4" />,
      badge: unreadCount > 0 ? `${unreadCount} YENİ` : messages.length,
    },
  ];

  const renderSidebarNav = () => (
    <nav className="flex flex-col divide-y divide-[#d9d0bf]/10">
      {navItems.map((item) => {
        const active = activeTab === item.id;
        const missingLabel = formatMissingBadge(translationAudit[item.id]);

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveTab(item.id);
              setMobileSidebarOpen(false);
            }}
            className={`flex min-h-[48px] w-full flex-col gap-1.5 px-4 py-3 text-left text-xs transition-colors cursor-pointer touch-manipulation ${
              active
                ? 'bg-[#d9d0bf] font-semibold text-[#000000]'
                : 'text-[#d9d0bf]/70 hover:bg-[#d9d0bf]/[0.05] hover:text-[#ece6db]'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="flex min-w-0 items-center gap-3">
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate uppercase tracking-[0.11em]">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`shrink-0 font-mono text-[10px] ${
                    active ? 'text-[#000000]/80' : 'text-[#d9d0bf]/45'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </div>

            {missingLabel && (
              <div className="pl-7">
                <span
                  className={`inline-block border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.14em] ${
                    active
                      ? 'border-[#000000]/45 bg-[#000000]/10 text-[#000000]'
                      : 'border-[#d9d0bf]/40 text-[#ece6db]'
                  }`}
                >
                  {missingLabel}
                </span>
              </div>
            )}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[100dvh] bg-[#000000] text-[#d9d0bf]">
      {/* Hidden JSON Import Input */}
      <input
        ref={jsonImportRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          void handleImportJson(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Sticky Top Admin Action Bar */}
      <header className="sticky top-0 z-40 border-b border-[#d9d0bf]/15 bg-[#000000]/95 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen((v) => !v)}
              aria-label="Admin Menüsü"
              className="inline-flex h-10 w-10 items-center justify-center border border-[#d9d0bf]/20 text-[#d9d0bf] lg:hidden cursor-pointer"
            >
              {mobileSidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <span className="font-display text-sm font-semibold tracking-[0.2em] text-[#ece6db]">
                YELBÖRÜ ADMIN
              </span>
              <span className="hidden border border-[#d9d0bf]/25 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#d9d0bf]/70 sm:inline-block">
                {storageMode === 'supabase' ? 'SUPABASE CANLI' : 'YEREL ÖNİZLEME'}
              </span>
              {hasUnsavedChanges && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#ece6db]">
                  <span className="h-1.5 w-1.5 bg-[#ece6db]" />
                  Kaydedilmemiş Değişiklik
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={saving}
              title="Değişiklikleri Yayınla (Ctrl+S)"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-none bg-[#d9d0bf] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#000000] transition-colors hover:bg-[#ece6db] disabled:opacity-50 cursor-pointer touch-manipulation"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Yayınlanıyor...' : 'Değişiklikleri Yayınla'}</span>
              <span className="hidden font-mono text-[9.5px] opacity-60 2xl:inline">CTRL+S</span>
            </button>

            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={handleRevertDraft}
                title="Kaydedilmemiş değişiklikleri geri al"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-none border border-[#d9d0bf]/40 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#ece6db] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Geri Al / İptal Et</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDownloadJson}
              title="JSON Yedek İndir"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#d9d0bf]/25 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#d9d0bf] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Yedek İndir (JSON)</span>
            </button>

            <button
              type="button"
              onClick={() => jsonImportRef.current?.click()}
              title="JSON Yedek Yükle"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#d9d0bf]/25 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#d9d0bf] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">JSON Yükle</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadTs}
              title="siteData.ts Olarak Dışa Aktar"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#d9d0bf]/25 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#d9d0bf] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
            >
              <FileCode2 className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">TS İndir</span>
            </button>

            <button
              type="button"
              onClick={requestGoToSite}
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#d9d0bf]/25 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#ece6db] transition-colors hover:bg-[#d9d0bf] hover:text-[#000000] cursor-pointer touch-manipulation"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Siteyi Görüntüle</span>
            </button>

            <button
              type="button"
              onClick={requestLogout}
              title="Çıkış Yap"
              className="inline-flex min-h-[40px] items-center gap-1.5 border border-[#d9d0bf]/20 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-[#d9d0bf]/70 transition-colors hover:border-[#ece6db] hover:text-[#ece6db] cursor-pointer touch-manipulation"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Çıkış Yap</span>
            </button>
          </div>
        </div>

        {/* Toast Notification Strip */}
        {toast && (
          <div
            role="status"
            className={`flex items-center gap-2 border-t px-4 py-2.5 font-mono text-xs sm:px-6 ${
              toast.type === 'ok'
                ? 'border-[#d9d0bf]/30 bg-[#d9d0bf]/12 text-[#ece6db]'
                : 'border-[#ece6db]/45 bg-[#d9d0bf]/15 text-[#ece6db]'
            }`}
          >
            {toast.type === 'ok' ? (
              <Check className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}
      </header>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="border-b border-[#d9d0bf]/15 bg-[#050505] lg:hidden">
          {renderSidebarNav()}
        </div>
      )}

      {/* Main Split Shell: Fixed Left Sidebar + Right Editor Area */}
      <div className="mx-auto flex max-w-[1600px]">
        <aside className="hidden w-64 shrink-0 border-r border-[#d9d0bf]/15 bg-[#050505] lg:block lg:min-h-[calc(100dvh-65px)]">
          <div className="sticky top-[65px]">{renderSidebarNav()}</div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">
          {activeTab === 'hero' && <HeroMetricsEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'updates' && <UpdatesEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'about' && <AboutEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'technology' && <TechnologyEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'team' && <TeamEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'projects' && <ProjectsEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'gallery' && <GalleryEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'sponsors' && <SponsorsEditor draft={draft} onChange={setDraft} />}
          {activeTab === 'contact' && (
            <ContactMessagesEditor
              draft={draft}
              onChange={setDraft}
              messages={messages}
              loadingMessages={loadingMessages}
              onRefreshMessages={() => void loadMessages()}
              onToggleRead={(id, read) => void handleToggleMessageRead(id, read)}
              onDeleteMessage={(id) => void handleDeleteMessage(id)}
            />
          )}
        </main>
      </div>

      {/* Unsaved Changes In-App Confirmation Modal */}
      {pendingLeave && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="unsaved-modal-title"
          onClick={() => setPendingLeave(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#000000]/90 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md border border-[#d9d0bf]/30 bg-[#050505] p-6 sm:p-8"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d9d0bf]/55">
              KAYDEDİLMEMİŞ DEĞİŞİKLİK UYARISI
            </p>
            <h3
              id="unsaved-modal-title"
              className="mt-2 font-display text-xl font-medium text-[#ece6db]"
            >
              {pendingLeave === 'logout'
                ? 'Yayınlanmamış değişikliklerle çıkış yapılsın mı?'
                : 'Yayınlanmamış değişikliklerle siteye dönülsün mü?'}
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#d9d0bf]/70 sm:text-sm">
              Yaptığınız düzenlemeler henüz yayınlanmadı. Çıkarsanız bu taslak değişiklikleri
              kaybolacaktır.
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleConfirmPublishAndLeave()}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-none bg-[#d9d0bf] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#000000] transition-colors hover:bg-[#ece6db] disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{saving ? 'Yayınlanıyor...' : 'Yayınla ve Devam Et'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleConfirmDiscardAndLeave()}
                className="flex min-h-[44px] w-full items-center justify-center rounded-none border border-[#d9d0bf]/30 px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#ece6db] transition-colors hover:bg-[#d9d0bf]/10 cursor-pointer"
              >
                Kaydetmeden Devam Et
              </button>

              <button
                type="button"
                onClick={() => setPendingLeave(null)}
                className="flex min-h-[42px] w-full items-center justify-center rounded-none border border-[#d9d0bf]/15 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-[#d9d0bf]/60 transition-colors hover:text-[#ece6db] cursor-pointer"
              >
                İptal (Düzenlemeye Dön)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminApp;
