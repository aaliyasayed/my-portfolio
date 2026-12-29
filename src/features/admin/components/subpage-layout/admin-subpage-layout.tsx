'use client';

import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { Button } from '@/components/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { DeleteButton } from '@/features/admin/components/icon-button';
import { Toast } from '@/features/admin/components/toast';
import styles from './admin-subpage-layout.module.scss';

export interface AdminSubpageLayoutProps {
  backHref: string;
  backLabel: string;
  title: string;
  statusLabel: 'New' | 'Unsaved' | 'Saved';
  liveHref?: string;
  saving?: boolean;
  dirty?: boolean;
  saveLabel?: string;
  error?: string | null;
  toast?: string | null;
  onDismissToast?: () => void;
  onSave: () => void;
  onDiscard?: () => void;
  onDelete?: () => void;
  deleteLabel?: string;
  deleteConfirmMessage?: string;
  children: ReactNode;
}

function ArrowLeftIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M19 12H5m6 6-6-6 6-6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function AdminSubpageLayout({
  backHref,
  backLabel,
  title,
  statusLabel,
  liveHref,
  saving = false,
  dirty = false,
  saveLabel,
  error,
  toast,
  onDismissToast,
  onSave,
  onDiscard,
  onDelete,
  deleteLabel = 'Delete',
  deleteConfirmMessage,
  children,
}: AdminSubpageLayoutProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!saving) onSave();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSave, saving]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const statusClass =
    statusLabel === 'Unsaved'
      ? styles.statusUnsaved
      : statusLabel === 'New'
        ? styles.statusNew
        : styles.statusSaved;

  const resolvedSaveLabel = saveLabel ?? (statusLabel === 'New' ? 'Create' : 'Save Changes');

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerLeft}>
            <Link href={backHref} className={styles.backLink}>
              <ArrowLeftIcon />
              <span>{backLabel}</span>
            </Link>
            <span className={styles.divider} aria-hidden="true" />
            <h1 className={styles.title}>{title}</h1>
            <span className={`${styles.statusPill} ${statusClass}`}>{statusLabel}</span>
          </div>

          <div className={styles.headerRight}>
            <ThemeToggle compact />
            {liveHref && (
              <a
                href={liveHref}
                target="_blank"
                rel="noreferrer"
                className={styles.liveLink}
              >
                <span>View live</span>
                <ExternalIcon />
              </a>
            )}
            {onDelete && (
              <DeleteButton
                onClick={onDelete}
                label={deleteLabel}
                confirmTitle="Delete item?"
                confirmMessage={deleteConfirmMessage}
                disabled={saving}
              />
            )}
            <Button
              type="button"
              variant="primary"
              size="compact"
              onClick={onSave}
              disabled={saving || (statusLabel !== 'New' && !dirty)}
            >
              {saving ? 'Saving…' : resolvedSaveLabel}
            </Button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {error && (
          <div className={styles.alertError} role="alert">
            {error}
          </div>
        )}
        <div className={styles.stack}>{children}</div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span className={styles.footerHint}>
            {dirty ? (
              <>
                <span className={styles.dirtyDot} aria-hidden="true" />
                Unsaved changes · Ctrl+S to save
              </>
            ) : statusLabel === 'New' ? (
              'Fill in details and save · Ctrl+S to create'
            ) : (
              'All changes saved'
            )}
          </span>
          <div className={styles.footerActions}>
            {dirty && onDiscard ? (
              <Button
                type="button"
                variant="secondary"
                size="compact"
                onClick={onDiscard}
                disabled={saving}
              >
                Discard
              </Button>
            ) : (
              <Link href={backHref} className={styles.footerBackBtn}>
                Back
              </Link>
            )}
            <Button
              type="button"
              variant="primary"
              size="compact"
              onClick={onSave}
              disabled={saving || (statusLabel !== 'New' && !dirty)}
            >
              {saving ? 'Saving…' : resolvedSaveLabel}
            </Button>
          </div>
        </div>
      </footer>

      {toast && onDismissToast && <Toast message={toast} onDismiss={onDismissToast} />}
    </div>
  );
}
