import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  siteData as defaultSiteData,
  type SiteData,
  type ContactMessage,
} from '../data/siteData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const LOCAL_DATA_KEY = 'yelboru_site_data_v1';
const LOCAL_MESSAGES_KEY = 'yelboru_contact_messages_v1';

interface SubmitMessageInput {
  name: string;
  email: string;
  subject: 'sponsorship' | 'membership' | 'general';
  message: string;
}

interface SiteDataContextValue {
  data: SiteData;
  loading: boolean;
  storageMode: 'supabase' | 'local';
  lastSyncedAt: string | null;
  refreshData: () => Promise<void>;
  saveSiteData: (nextData: SiteData) => Promise<{ ok: boolean; error?: string }>;
  resetToDefaults: () => Promise<{ ok: boolean; error?: string }>;
  submitContactMessage: (input: SubmitMessageInput) => Promise<{ ok: boolean; error?: string }>;
  fetchContactMessages: () => Promise<ContactMessage[]>;
  toggleMessageRead: (id: string, read: boolean) => Promise<boolean>;
  deleteContactMessage: (id: string) => Promise<boolean>;
}

const SiteDataContext = createContext<SiteDataContextValue | undefined>(undefined);

/**
 * Safely deep-merges partial/older saved JSON with defaultSiteData
 * so missing nested sections (e.g., updatesSection, deckPdfUrl) never crash the UI.
 */
export function mergeSiteData(incoming: unknown): SiteData {
  if (!incoming || typeof incoming !== 'object') {
    return structuredClone(defaultSiteData);
  }
  const src = incoming as Partial<SiteData>;

  return {
    brand: { ...defaultSiteData.brand, ...(src.brand ?? {}) },
    navNavigation: Array.isArray(src.navNavigation) ? src.navNavigation : defaultSiteData.navNavigation,
    navigation: Array.isArray(src.navigation) ? src.navigation : defaultSiteData.navigation,
    navCta: src.navCta ?? defaultSiteData.navCta,
    hero: { ...defaultSiteData.hero, ...(src.hero ?? {}) },
    metrics: Array.isArray(src.metrics) ? src.metrics : defaultSiteData.metrics,
    about: { ...defaultSiteData.about, ...(src.about ?? {}) },
    projectsSection: {
      ...defaultSiteData.projectsSection,
      ...(src.projectsSection ?? {}),
      viewModes: {
        ...defaultSiteData.projectsSection.viewModes,
        ...(src.projectsSection?.viewModes ?? {}),
      },
    },
    aircraft: Array.isArray(src.aircraft) ? src.aircraft : defaultSiteData.aircraft,
    technologySection: {
      ...defaultSiteData.technologySection,
      ...(src.technologySection ?? {}),
      domains: Array.isArray(src.technologySection?.domains)
        ? src.technologySection.domains
        : defaultSiteData.technologySection.domains,
    },
    teamSection: {
      ...defaultSiteData.teamSection,
      ...(src.teamSection ?? {}),
      departments: Array.isArray(src.teamSection?.departments)
        ? src.teamSection.departments
        : defaultSiteData.teamSection.departments,
      members: Array.isArray(src.teamSection?.members)
        ? src.teamSection.members
        : defaultSiteData.teamSection.members,
    },
    gallerySection: {
      ...defaultSiteData.gallerySection,
      ...(src.gallerySection ?? {}),
      items: Array.isArray(src.gallerySection?.items)
        ? src.gallerySection.items
        : defaultSiteData.gallerySection.items,
    },
    sponsorsSection: {
      ...defaultSiteData.sponsorsSection,
      ...(src.sponsorsSection ?? {}),
      tiers: {
        ...defaultSiteData.sponsorsSection.tiers,
        ...(src.sponsorsSection?.tiers ?? {}),
      },
      sponsors: Array.isArray(src.sponsorsSection?.sponsors)
        ? src.sponsorsSection.sponsors
        : defaultSiteData.sponsorsSection.sponsors,
      deckCta: {
        ...defaultSiteData.sponsorsSection.deckCta,
        ...(src.sponsorsSection?.deckCta ?? {}),
      },
    },
    updatesSection: {
      ...defaultSiteData.updatesSection,
      ...(src.updatesSection ?? {}),
      items: Array.isArray(src.updatesSection?.items)
        ? src.updatesSection.items
        : defaultSiteData.updatesSection.items,
    },
    contactSection: {
      ...defaultSiteData.contactSection,
      ...(src.contactSection ?? {}),
      info: {
        ...defaultSiteData.contactSection.info,
        ...(src.contactSection?.info ?? {}),
      },
      subjects: Array.isArray(src.contactSection?.subjects)
        ? src.contactSection.subjects
        : defaultSiteData.contactSection.subjects,
      socials: Array.isArray(src.contactSection?.socials)
        ? src.contactSection.socials
        : defaultSiteData.contactSection.socials,
    },
    footer: { ...defaultSiteData.footer, ...(src.footer ?? {}) },
  };
}

function loadLocalData(): SiteData {
  try {
    const raw = window.localStorage.getItem(LOCAL_DATA_KEY);
    if (!raw) return structuredClone(defaultSiteData);
    return mergeSiteData(JSON.parse(raw));
  } catch {
    return structuredClone(defaultSiteData);
  }
}

function loadLocalMessages(): ContactMessage[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_MESSAGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalMessages(messages: ContactMessage[]) {
  try {
    window.localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(messages));
  } catch {
    // ignore quota errors
  }
}

export const SiteDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SiteData>(() =>
    typeof window !== 'undefined' && !isSupabaseConfigured
      ? loadLocalData()
      : structuredClone(defaultSiteData)
  );
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const storageMode: 'supabase' | 'local' = isSupabaseConfigured ? 'supabase' : 'local';

  const refreshData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setData(loadLocalData());
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data: row, error } = await supabase
        .from('site_content')
        .select('payload, updated_at')
        .eq('id', 'main')
        .maybeSingle();

      if (!error && row?.payload) {
        setData(mergeSiteData(row.payload));
        setLastSyncedAt(row.updated_at ?? new Date().toISOString());
      } else {
        // Fallback cleanly to defaultSiteData if table has no row yet
        setData(structuredClone(defaultSiteData));
      }
    } catch {
      // Never break the public site if network fails
      setData(structuredClone(defaultSiteData));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const saveSiteData = useCallback(
    async (nextData: SiteData): Promise<{ ok: boolean; error?: string }> => {
      const normalized = mergeSiteData(nextData);

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('site_content').upsert(
          {
            id: 'main',
            payload: normalized,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );

        if (error) {
          return { ok: false, error: error.message };
        }

        setData(normalized);
        setLastSyncedAt(new Date().toISOString());
        return { ok: true };
      }

      try {
        window.localStorage.setItem(LOCAL_DATA_KEY, JSON.stringify(normalized));
        setData(normalized);
        setLastSyncedAt(new Date().toISOString());
        return { ok: true };
      } catch {
        return {
          ok: false,
          error:
            'Yerel depolama limiti aşıldı (büyük görseller için Supabase Storage bağlayın veya JSON yedek indirin).',
        };
      }
    },
    []
  );

  const resetToDefaults = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    const fresh = structuredClone(defaultSiteData);
    if (!isSupabaseConfigured) {
      try {
        window.localStorage.removeItem(LOCAL_DATA_KEY);
      } catch {
        // ignore
      }
      setData(fresh);
      return { ok: true };
    }
    return saveSiteData(fresh);
  }, [saveSiteData]);

  const submitContactMessage = useCallback(
    async (input: SubmitMessageInput): Promise<{ ok: boolean; error?: string }> => {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('contact_messages').insert({
          name: input.name.trim(),
          email: input.email.trim(),
          subject: input.subject,
          message: input.message.trim(),
          read: false,
        });
        if (error) {
          return { ok: false, error: error.message };
        }
        return { ok: true };
      }

      const existing = loadLocalMessages();
      const newMsg: ContactMessage = {
        id: `msg-${Date.now()}`,
        created_at: new Date().toISOString(),
        name: input.name.trim(),
        email: input.email.trim(),
        subject: input.subject,
        message: input.message.trim(),
        read: false,
      };
      saveLocalMessages([newMsg, ...existing]);
      return { ok: true };
    },
    []
  );

  const fetchContactMessages = useCallback(async (): Promise<ContactMessage[]> => {
    if (isSupabaseConfigured && supabase) {
      const { data: rows, error } = await supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false });
      if (error || !rows) return [];
      return rows as ContactMessage[];
    }
    return loadLocalMessages();
  }, []);

  const toggleMessageRead = useCallback(async (id: string, read: boolean): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('contact_messages').update({ read }).eq('id', id);
      return !error;
    }
    const updated = loadLocalMessages().map((m) => (m.id === id ? { ...m, read } : m));
    saveLocalMessages(updated);
    return true;
  }, []);

  const deleteContactMessage = useCallback(async (id: string): Promise<boolean> => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('contact_messages').delete().eq('id', id);
      return !error;
    }
    const updated = loadLocalMessages().filter((m) => m.id !== id);
    saveLocalMessages(updated);
    return true;
  }, []);

  return (
    <SiteDataContext.Provider
      value={{
        data,
        loading,
        storageMode,
        lastSyncedAt,
        refreshData,
        saveSiteData,
        resetToDefaults,
        submitContactMessage,
        fetchContactMessages,
        toggleMessageRead,
        deleteContactMessage,
      }}
    >
      {children}
    </SiteDataContext.Provider>
  );
};

export function useSiteData(): SiteDataContextValue {
  const ctx = useContext(SiteDataContext);
  if (!ctx) {
    throw new Error('useSiteData must be used within a SiteDataProvider');
  }
  return ctx;
}
