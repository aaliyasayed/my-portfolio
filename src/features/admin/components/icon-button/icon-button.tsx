'use client';

import { useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { ConfirmDialog } from '@/components/modal';
import styles from './icon-button.module.scss';

type IconButtonVariant = 'compact' | 'round';

type IconButtonProps = {
  label: string;
  children: ReactNode;
  variant?: IconButtonVariant;
  tone?: 'default' | 'danger';
  className?: string;
} & (
  | (Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'> & { href?: never })
  | ({ href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'>)
);

function buttonClassName(variant: IconButtonVariant, tone: 'default' | 'danger', className: string) {
  return [
    styles.button,
    variant === 'round' ? styles.round : styles.compact,
    tone === 'danger' ? styles.danger : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function IconButton({
  label,
  children,
  variant = 'compact',
  tone = 'default',
  className = '',
  href,
  ...props
}: IconButtonProps) {
  const classNames = buttonClassName(variant, tone, className);

  if (href) {
    return (
      <a
        href={href}
        className={classNames}
        aria-label={label}
        title={label}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type="button"
      className={classNames}
      aria-label={label}
      title={label}
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  );
}

function TrashIcon() {
  return (
    <svg className={styles.icon} width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M10 11v6M14 11v6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function ExternalIcon() {
  return (
    <svg className={styles.icon} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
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

function LogoutIcon() {
  return (
    <svg className={styles.icon} width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DeleteButton({
  onClick,
  label = 'Remove',
  className = '',
  disabled,
  confirmTitle = 'Remove item?',
  confirmMessage,
}: {
  onClick: () => void;
  label?: string;
  className?: string;
  disabled?: boolean;
  confirmTitle?: string;
  confirmMessage?: string;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const message =
    confirmMessage ?? `Are you sure you want to ${label.toLowerCase()}? This cannot be undone.`;

  return (
    <>
      <IconButton
        label={label}
        tone="danger"
        className={className}
        disabled={disabled}
        onClick={() => setConfirmOpen(true)}
      >
        <TrashIcon />
      </IconButton>
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={onClick}
        title={confirmTitle}
        message={message}
        confirmLabel={label}
      />
    </>
  );
}

export function VisitSiteButton({ href = '/' }: { href?: string }) {
  return (
    <IconButton label="View public site" variant="round" href={href} target="_blank" rel="noreferrer">
      <ExternalIcon />
    </IconButton>
  );
}

export function LogoutButton({ onClick }: { onClick: () => void }) {
  return (
    <IconButton label="Log out" variant="round" onClick={onClick}>
      <LogoutIcon />
    </IconButton>
  );
}
