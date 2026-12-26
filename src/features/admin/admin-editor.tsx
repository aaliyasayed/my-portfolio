'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PortfolioData } from '@/lib/types';
import { Button } from '@/components/button';
import { Loader } from '@/components/loader';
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
          {error ?? 'Could not load portfolio'}
        </div>
      </main>
    );
  }

  const onChange: EditorOnChange = (next) => setData(next);
  const activeTab = navOptions.find((o): o is NavTabOption => isNavTab(o) && o.id === tab);
  const ActiveEditor = activeTab?.Editor;

  return (
    <>
      <header className={styles.topBar}>
        <div className={styles.topBarInner}>
          <div className={styles.topBarRow}>
            <nav className={styles.tabs} aria-label="Sections">
              {navOptions.map((option, index) =>
                option.type === 'separator' ? (
                  <span
                    key={`sep-${index}`}
                    className={styles.tabSeparator}
                    role="separator"
                    aria-orientation="vertical"
                  />
                ) : (
                  <button
                    key={option.id}
                    type="button"
                    className={`${styles.tab} ${tab === option.id ? styles.tabActive : ''}`}
                    onClick={() => setTab(option.id)}
                  >
                    {option.label}
                  </button>
                ),
              )}
            </nav>
            <div className={styles.topBarActions}>
              <VisitSiteButton />
              <LogoutButton onClick={() => void logout()} />
            </div>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {error && <div className={`${styles.alert} ${styles.alertError}`}>{error}</div>}
        {ActiveEditor && <ActiveEditor data={data} onChange={onChange} />}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <Button type="button" variant="secondary" size="compact" onClick={() => void load()} disabled={saving}>
            Reload
          </Button>
          <Button type="button" variant="primary" size="compact" onClick={() => void save()} disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </footer>

      {message && <Toast message={message} onDismiss={dismissToast} />}
    </>
  );
}
