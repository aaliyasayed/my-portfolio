import { Button } from '@/components/button';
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

export function AddListItemButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button type="button" variant="primary" size="compact" onClick={onClick}>
      + {label}
    </Button>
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
