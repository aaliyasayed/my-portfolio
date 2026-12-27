'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PortfolioData } from '@/lib/types';
import { Button } from '@/components/button';
import { BrandMark } from '@/components/brand-mark/brand-mark';
import { Loader } from '@/components/loader';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogoutButton, VisitSiteButton } from '@/features/admin/components/icon-button';
import { Toast } from '@/features/admin/components/toast';
import { isNavTab, navOptions, type AdminTabId, type NavTabOption } from '@/features/admin/registry';
import type { EditorOnChange } from '@/features/admin/types';
import styles from './admin-editor.module.scss';
import shellStyles from '@/features/admin/shell/admin-shell.module.scss';

export function AdminEditor() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [tab, setTab] = useState<AdminTabId>('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const dismissToast = useCallback(() => setMessage(null), []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/portfolio');
      const json = (await res.json()) as PortfolioData & { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Failed to load');
      setData(json);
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
        const res = await fetch('/api/admin/portfolio');
        const json = (await res.json()) as PortfolioData & { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Failed to load');
        if (!cancelled) setData(json);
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

  const save = async () => {
    if (!data) return;
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Save failed');
      setMessage('Saved. Public site will show changes on next visit.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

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
  const activeTab = navOptions.find(
    (o): o is NavTabOption => isNavTab(o) && o.id === tab,
  );
  const ActiveEditor = activeTab?.Editor;

  const handleSelectTab = (id: AdminTabId) => {
    setTab(id);
    setMobileNavOpen(false);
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
        className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ''}`}
        aria-label="Dashboard navigation"
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.brand}>
            <BrandMark size={22} />
            <span className={styles.brandName}>aliya.dev</span>
            <span className={styles.cmsBadge}>CMS</span>
          </div>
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
          {navOptions.map((option, index) =>
            option.type === 'separator' ? (
              <div
                key={`sep-${index}`}
                className={styles.navSeparator}
                role="separator"
                aria-orientation="horizontal"
              />
            ) : (
              <button
                key={option.id}
                type="button"
                className={`${styles.navItem} ${tab === option.id ? styles.navItemActive : ''}`}
                aria-current={tab === option.id ? 'page' : undefined}
                onClick={() => handleSelectTab(option.id)}
              >
                {option.label}
              </button>
            ),
          )}
        </nav>

        <div className={styles.sidebarFooter}>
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
            <ThemeToggle compact />
          </div>
        </header>

        <main className={styles.main}>
          {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
          {ActiveEditor && <ActiveEditor data={data} onChange={onChange} />}
        </main>

        <footer className={styles.footer}>
          <div className={styles.footerInner}>
            <span className={styles.footerHint}>Changes publish to D1 on save</span>
            <div className={styles.footerActions}>
              <Button
                type="button"
                variant="secondary"
                size="compact"
                onClick={() => void load()}
                disabled={saving}
              >
                Reload
              </Button>
              <Button
                type="button"
                variant="primary"
                size="compact"
                onClick={() => void save()}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </footer>
      </div>

      {message && <Toast message={message} onDismiss={dismissToast} />}
    </div>
  );
}
