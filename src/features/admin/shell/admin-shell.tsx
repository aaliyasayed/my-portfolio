import styles from './admin-shell.module.scss';

export function AdminShell({ children }: { children: React.ReactNode }) {
  return <div className={styles.shell}>{children}</div>;
}
