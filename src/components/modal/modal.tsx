'use client';

import { ReactNode, useEffect, useCallback, useRef, RefObject } from 'react';
import { createPortal } from 'react-dom';
import styles from './modal.module.scss';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  title?: string;
  /** Optional content rendered in the header below the title */
  headerContent?: ReactNode;
  /** Optional content aligned to the header right (e.g. metadata below close) */
  headerAside?: ReactNode;
  /** Optional footer bar pinned below the scrolling body */
  footer?: ReactNode;
  /** Visual surface variant (default: 'dark' for backward compatibility) */
  variant?: 'light' | 'dark';
  /** Optional class for the modal panel */
  modalClassName?: string;
  /** Optional class for the modal content wrapper */
  contentClassName?: string;
  /** Element to restore focus to when the modal closes */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  isOpen,
  onClose,
  children,
  title,
  headerContent,
  headerAside,
  footer,
  variant = 'dark',
  modalClassName = '',
  contentClassName = '',
  returnFocusRef,
}: ModalProps) {
  const modalPanelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleEscape = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  const handleTabTrap = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'Tab' || !modalPanelRef.current) return;

    const focusable = Array.from(
      modalPanelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ).filter((el) => !el.hasAttribute('disabled') && el.offsetParent !== null);

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('keydown', handleTabTrap);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    modalPanelRef.current?.focus({ preventScroll: true });

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('keydown', handleTabTrap);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      returnFocusRef?.current?.focus({ preventScroll: true });
    };
  }, [isOpen, handleEscape, handleTabTrap, returnFocusRef]);

  if (!isOpen) return null;

  const isLight = variant === 'light';
  const hasHeader = Boolean(title || headerContent || headerAside);

  const modalContent = (
    <div
      className={`${styles.overlay} ${isLight ? styles.overlayLight : ''}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={hasHeader ? 'modal-title' : undefined}
    >
      <div
        ref={modalPanelRef}
        tabIndex={-1}
        className={`${styles.modal} ${isLight ? styles.modalLight : ''} ${modalClassName} ${!hasHeader ? styles.modalNoTitle : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <div className={hasHeader ? styles.modalHeader : styles.modalHeaderMinimal}>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
          {hasHeader && (
            <div className={styles.modalHeaderBody}>
              <div className={styles.modalHeaderMain}>
                {title && (
                  <h2 id="modal-title" className={styles.title}>
                    {title}
                  </h2>
                )}
                {headerContent && (
                  <div className={title ? styles.headerContent : ''}>{headerContent}</div>
                )}
              </div>
              {headerAside && <div className={styles.headerAside}>{headerAside}</div>}
            </div>
          )}
        </div>
        <div className={`${styles.content} ${contentClassName}`}>{children}</div>
        {footer && <div className={styles.modalFooter}>{footer}</div>}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
