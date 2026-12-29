import Link from 'next/link';
import styles from './admin-panel.module.scss';

export function PanelHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <header className={styles.panelHeader}>
      <h2 className={styles.panelTitle}>{title}</h2>
      {description && <p className={styles.panelDescription}>{description}</p>}
    </header>
  );
}

export function SectionDivider() {
  return <hr className={styles.sectionDivider} aria-hidden />;
}

function PlusIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ClearIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

type AddListItemButtonProps =
  | { label: string; onClick: () => void; href?: never }
  | { label: string; href: string; onClick?: never };

export function AddListItemButton({ label, onClick, href }: AddListItemButtonProps) {
  if (href) {
    return (
      <Link href={href} className={styles.addBtn}>
        <PlusIcon />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button type="button" className={styles.addBtn} onClick={onClick}>
      <PlusIcon />
      <span>{label}</span>
    </button>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  ariaLabel = 'Search items',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div className={className ? `${styles.searchWrap} ${className}` : styles.searchWrap}>
      <span className={styles.searchIcon} aria-hidden="true">
        <SearchIcon />
      </span>
      <input
        type="text"
        role="searchbox"
        className={styles.searchInput}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
      />
      {value.length > 0 && (
        <button
          type="button"
          className={styles.searchClear}
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <ClearIcon />
        </button>
      )}
    </div>
  );
}

export function BlockHeader({
  title,
  count,
}: {
  title: string;
  count?: number;
}) {
  return (
    <h3 className={styles.blockHeader}>
      {title}
      {count !== undefined && <span className={styles.blockCount}>{count}</span>}
    </h3>
  );
}
