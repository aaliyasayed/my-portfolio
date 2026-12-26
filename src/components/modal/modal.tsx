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
    [onClose]
  );

  const handleTabTrap = useCallback((e: KeyboardEvent) => {
    if (e.key !== 'Tab' || !modalPanelRef.current) return;

    const focusable = Array.from(
      modalPanelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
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

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('keydown', handleTabTrap);
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('keydown', handleTabTrap);
      document.body.style.overflow = '';
      returnFocusRef?.current?.focus();
    };
  }, [isOpen, handleEscape, handleTabTrap, returnFocusRef]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? 'modal-title' : undefined}
    >
      <div
        ref={modalPanelRef}
        className={`${styles.modal} ${modalClassName} ${!title && !headerContent && !headerAside ? styles.modalNoTitle : ''}`}
        onClick={(e) => e.stopPropagation()}
        role="document"
      >
        <div
          className={
            title || headerContent || headerAside
              ? styles.modalHeader
              : styles.modalHeaderMinimal
          }
        >
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close modal"
          >
            ×
          </button>
          {(title || headerContent || headerAside) && (
            <div className={styles.modalHeaderBody}>
              <div className={styles.modalHeaderMain}>
                {title && (
                  <h2 id="modal-title" className={styles.title}>
                    {title}
                  </h2>
                )}
                {headerContent && (
                  <div className={styles.headerContent}>{headerContent}</div>
                )}
              </div>
              {headerAside && (
                <div className={styles.headerAside}>{headerAside}</div>
              )}
            </div>
          )}
        </div>
        <div className={`${styles.content} ${contentClassName}`}>
          {children}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
