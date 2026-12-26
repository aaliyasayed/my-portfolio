'use client';

import { useEffect } from 'react';
import styles from './toast.module.scss';

export type ToastVariant = 'success' | 'error';

interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({
  message,
  variant = 'success',
  onDismiss,
  durationMs = 5000,
}: ToastProps) {
  useEffect(() => {
    const id = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(id);
  }, [message, durationMs, onDismiss]);

  const variantClass = variant === 'error' ? styles.toastError : styles.toastSuccess;

  return (
    <div role="status" aria-live="polite" className={`${styles.toast} ${variantClass}`}>
      <p className={styles.message}>{message}</p>
      <button
        type="button"
        className={styles.dismiss}
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        ×
      </button>
    </div>
  );
}
