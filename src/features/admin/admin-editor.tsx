'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PortfolioData } from '@/lib/types';
import { PORTFOLIO_SECTION_KEYS, type PortfolioSectionKey } from '@/lib/validations';
import { Button } from '@/components/button';
import { BrandMark } from '@/components/brand-mark/brand-mark';
import { Loader } from '@/components/loader';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogoutButton, VisitSiteButton } from '@/features/admin/components/icon-button';
import { AdminNavIcon } from '@/features/admin/components/nav-icons';
import { Toast } from '@/features/admin/components/toast';
import { AdminOverview } from '@/features/admin/overview';
import {
  allNavTabs,
  navEntries,
  type AdminTabId,
  type NavTabOption,
} from '@/features/admin/registry';
import type { EditorCommitSection, EditorOnChange } from '@/features/admin/types';
import styles from './admin-editor.module.scss';
import shellStyles from '@/features/admin/shell/admin-shell.module.scss';

function initialGroupState(): Record<string, boolean> {
  const state: Record<string, boolean> = {};
  for (const entry of navEntries) {
    if (entry.type === 'accordion') {
      state[entry.id] = entry.defaultOpen ?? true;
    }
  }
  return state;
}

export function AdminEditor({ initialTab }: { initialTab?: AdminTabId } = {}) {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [savedData, setSavedData] = useState<PortfolioData | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [dbEnv, setDbEnv] = useState<string>('local');
  const [tab, setTab] = useState<AdminTabId>(initialTab ?? 'overview');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(initialGroupState);

  const dismissToast = useCallback(() => setMessage(null), []);

  const dirtySections = useMemo<PortfolioSectionKey[]>(() => {
    if (!data || !savedData) return [];
    const dirty: PortfolioSectionKey[] = [];
    for (const key of PORTFOLIO_SECTION_KEYS) {
      if (JSON.stringify(data[key]) !== JSON.stringify(savedData[key])) {
        dirty.push(key);
      }
    }
    return dirty;
  }, [data, savedData]);

  const dirtySet = useMemo(() => new Set<PortfolioSectionKey>(dirtySections), [dirtySections]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/portfolio', { cache: 'no-store' });
      const json = (await res.json()) as PortfolioData & { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Failed to load');
      const headerUpdated = Number(res.headers.get('X-Portfolio-Updated-At'));
      setUpdatedAt(Number.isFinite(headerUpdated) && headerUpdated > 0 ? headerUpdated : null);
      const headerEnv = res.headers.get('X-Portfolio-Db-Env')?.trim();
      if (headerEnv) setDbEnv(headerEnv);
      setData(json);
      setSavedData(json);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [tab]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileNavOpen]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/portfolio', { cache: 'no-store' });
        const json = (await res.json()) as PortfolioData & { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Failed to load');
        if (!cancelled) {
          const headerUpdated = Number(res.headers.get('X-Portfolio-Updated-At'));
          setUpdatedAt(Number.isFinite(headerUpdated) && headerUpdated > 0 ? headerUpdated : null);
          const headerEnv = res.headers.get('X-Portfolio-Db-Env')?.trim();
          if (headerEnv) setDbEnv(headerEnv);
          setData(json);
          setSavedData(json);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const save = useCallback(async () => {
    if (!data || dirtySections.length === 0 || saving) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const patchSections: Partial<PortfolioData> = {};
      for (const key of dirtySections) {
        (patchSections as Record<string, unknown>)[key] = data[key];
      }

      const res = await fetch('/api/admin/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sections: patchSections }),
      });
      const json = (await res.json()) as {
        error?: string;
        errors?: string[];
        updatedAt?: number;
        updatedSections?: string[];
      };
      if (!res.ok) {
        throw new Error(json.error ?? 'Save failed');
      }
      setSavedData(data);
      if (typeof json.updatedAt === 'number') setUpdatedAt(json.updatedAt);
      const count = dirtySections.length;
      setMessage(
        `Saved ${count} section${count === 1 ? '' : 's'} (${dirtySections.join(', ')}). Public site updated.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }, [data, dirtySections, saving]);

  const commitSection = useCallback<EditorCommitSection>(
    async (section, nextData, toastMessage) => {
      const previousSection = savedData?.[section] ?? data?.[section];
      setData(nextData);
      setError(null);
      setMessage(null);
      try {
        const res = await fetch('/api/admin/portfolio', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sections: { [section]: nextData[section] } }),
        });
        const json = (await res.json()) as {
          error?: string;
          updatedAt?: number;
        };
        if (!res.ok) {
          throw new Error(json.error ?? 'Save failed');
        }
        setSavedData((prev) =>
          prev ? { ...prev, [section]: nextData[section] } : nextData,
        );
        if (typeof json.updatedAt === 'number') setUpdatedAt(json.updatedAt);
        if (toastMessage) setMessage(toastMessage);
        return true;
      } catch (err) {
        if (previousSection !== undefined) {
          setData((prev) =>
            prev ? { ...prev, [section]: previousSection } : prev,
          );
        }
        setError(err instanceof Error ? err.message : 'Save failed');
        return false;
      }
    },
    [data, savedData],
  );

  const discard = useCallback(() => {
    if (!savedData) return;
    setData(savedData);
    setError(null);
    setMessage('Unsaved changes discarded.');
  }, [savedData]);

  // Ctrl+S / Cmd+S keyboard shortcut to save dirty sections
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (dirtySections.length > 0 && !saving) {
          void save();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dirtySections.length, save, saving]);

  // Warn before closing tab with unsaved changes
  useEffect(() => {
    if (dirtySections.length === 0) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirtySections.length]);

  const logout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  };

  if (loading) {
    return (
      <div className={shellStyles.loadingWrap}>
        <Loader fullPage={false} />
      </div>
    );
  }

  if (!data) {
    return (
      <main className={styles.main}>
        <div className={`${styles.alert} ${styles.alertError}`}>
          {error ?? 'Could not load portfolio data. Refresh or try again.'}
        </div>
      </main>
    );
  }

  const onChange: EditorOnChange = (next) => setData(next);
  const activeTab = allNavTabs.find((o) => o.id === tab);
  const ActiveEditor = activeTab?.Editor;

  const handleSelectTab = (id: AdminTabId) => {
    setTab(id);
    setMobileNavOpen(false);
    if (typeof window !== 'undefined') {
      const nextUrl = id === 'overview' ? '/admin' : `/admin?tab=${encodeURIComponent(id)}`;
      window.history.replaceState(null, '', nextUrl);
    }
    // Automatically expand parent accordion if navigating from Overview quick links
    for (const entry of navEntries) {
      if (entry.type === 'accordion' && entry.items.some((i) => i.id === id)) {
        setOpenGroups((prev) => (prev[entry.id] ? prev : { ...prev, [entry.id]: true }));
      }
    }
  };

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const formattedUpdated = updatedAt
    ? new Date(updatedAt * 1000).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const dbEnvLower = dbEnv.toLowerCase();
  const dbEnvLabel =
    dbEnvLower === 'local'
      ? 'Local'
      : dbEnvLower === 'production' || dbEnvLower === 'prod'
        ? 'Production'
        : dbEnvLower === 'preview'
          ? 'Preview'
          : dbEnv;
  const dbEnvClass =
    dbEnvLower === 'production' || dbEnvLower === 'prod'
      ? styles.statusPillProd
      : dbEnvLower === 'local'
        ? styles.statusPillLocal
        : styles.statusPillPreview;

  const renderTabButton = (item: NavTabOption, isChild: boolean) => {
    const isActive = tab === item.id;
    const isDirty = item.sectionKey ? dirtySet.has(item.sectionKey) : false;
    const itemCount = item.count ? item.count(data) : undefined;

    return (
      <button
        key={item.id}
        type="button"
        title={sidebarCollapsed ? item.label : undefined}
        className={`${styles.navItem} ${isChild ? styles.navChildItem : styles.navTopItem} ${isActive ? styles.navItemActive : ''}`}
        aria-current={isActive ? 'page' : undefined}
        onClick={() => handleSelectTab(item.id)}
      >
        <AdminNavIcon id={item.icon} size={16} className={styles.navIcon} />
        <span className={styles.navItemLabel}>{item.label}</span>
        <span className={styles.navItemMeta}>
          {isDirty && (
            <span
              className={styles.dirtyDot}
              title="Unsaved changes"
              aria-label="Unsaved changes"
            />
          )}
          {typeof itemCount === 'number' && (
            <span className={`${styles.navCount} ${isActive ? styles.navCountActive : ''}`}>
              {itemCount}
            </span>
          )}
        </span>
      </button>
    );
  };

  return (
    <div className={styles.layout}>
      {mobileNavOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''} ${sidebarCollapsed ? styles.sidebarCollapsed : ''}`}
        aria-label="Dashboard navigation"
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <BrandMark size={22} />
            <span className={styles.brandName}>aliya.dev</span>
          </div>
          <button
            type="button"
            className={styles.collapseBtn}
            onClick={() => setSidebarCollapsed((prev) => !prev)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <AdminNavIcon id={sidebarCollapsed ? 'sidebarExpand' : 'sidebarCollapse'} size={16} />
          </button>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            ×
          </button>
        </div>

        <nav className={styles.nav} aria-label="Sections">
          {navEntries.map((entry, idx) => {
            if (entry.type === 'tab') {
              return renderTabButton(entry, false);
            }

            const isOpen = Boolean(openGroups[entry.id]);
            const hasDirtyChild = entry.items.some(
              (child) => child.sectionKey && dirtySet.has(child.sectionKey),
            );
            const hasActiveChild = entry.items.some((child) => child.id === tab);

            return (
              <div
                key={entry.id}
                className={`${styles.navGroup} ${idx === 2 ? styles.navGroupAfterDivider : ''}`}
              >
                {sidebarCollapsed ? (
                  <div className={styles.collapsedGroupList}>
                    {entry.items.map((child) => renderTabButton(child, false))}
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`${styles.navGroupTrigger} ${hasActiveChild ? styles.navGroupTriggerActive : ''}`}
                      aria-expanded={isOpen}
                      aria-controls={`nav-group-${entry.id}`}
                      onClick={() => toggleGroup(entry.id)}
                    >
                      <AdminNavIcon id={entry.icon} size={16} className={styles.navIcon} />
                      <span className={styles.navGroupTitle}>{entry.label}</span>
                      <span className={styles.navGroupRight}>
                        {!isOpen && hasDirtyChild && (
                          <span
                            className={styles.dirtyDot}
                            title="Unsaved changes inside group"
                            aria-label="Unsaved changes inside group"
                          />
                        )}
                        <AdminNavIcon
                          id="chevron"
                          size={14}
                          className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}
                        />
                      </span>
                    </button>
                    {isOpen && (
                      <div id={`nav-group-${entry.id}`} className={styles.navTree}>
                        {entry.items.map((child) => renderTabButton(child, true))}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.statusRow}>
            <span
              className={`${styles.statusPill} ${dbEnvClass}`}
              title={`Connected to ${dbEnvLabel} D1 database`}
            >
              {dbEnvLabel}
            </span>
          </div>
          <div className={styles.sidebarActions}>
            <ThemeToggle compact />
            <VisitSiteButton />
            <LogoutButton onClick={() => void logout()} />
          </div>
        </div>
      </aside>

      <div className={styles.content}>
        <header className={styles.mobileBar}>
          <button
            type="button"
            className={styles.menuBtn}
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileNavOpen}
          >
            <span />
            <span />
            <span />
          </button>
          <span className={styles.mobileTitle}>{activeTab?.label ?? 'Dashboard'}</span>
          <div className={styles.mobileActions}>
            {dirtySections.length > 0 && <span className={styles.dirtyDot} aria-label="Unsaved changes" />}
            <ThemeToggle compact />
          </div>
        </header>

        <main className={styles.main}>
          {error && (
            <div className={`${styles.alert} ${styles.alertError}`} role="alert">
              {error}
            </div>
          )}
          {tab === 'overview' ? (
            <AdminOverview
              data={data}
              updatedAt={updatedAt}
              dirtyCount={dirtySections.length}
              onNavigate={handleSelectTab}
              onImport={(next) => {
                setData(next);
                setMessage('Backup imported into editor. Click Save Changes to publish.');
              }}
            />
          ) : (
            ActiveEditor && (
              <ActiveEditor
                data={data}
                onChange={onChange}
                onCommitSection={commitSection}
              />
            )
          )}
        </main>

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <span className={styles.footerHint}>
              {dirtySections.length > 0 ? (
                <>
                  <span className={styles.dirtyDotInline} aria-hidden="true" />
                  {dirtySections.length} unsaved section{dirtySections.length === 1 ? '' : 's'} · Ctrl+S to save
                </>
              ) : (
                <>
                  All changes saved{formattedUpdated ? ` · ${formattedUpdated}` : ''}
                </>
              )}
            </span>
            <div className={styles.footerActions}>
              {dirtySections.length > 0 ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  onClick={discard}
                  disabled={saving}
                >
                  Discard
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  size="compact"
                  onClick={() => void load()}
                  disabled={saving}
                >
                  Reload
                </Button>
              )}
              <Button
                type="button"
                variant="primary"
                size="compact"
                onClick={() => void save()}
                disabled={saving || dirtySections.length === 0}
              >
                {saving
                  ? 'Saving…'
                  : dirtySections.length > 0
                    ? `Save Changes (${dirtySections.length})`
                    : 'Saved'}
              </Button>
            </div>
          </div>
        </footer>
      </div>

      {message && <Toast message={message} onDismiss={dismissToast} />}
    </div>
  );
}
