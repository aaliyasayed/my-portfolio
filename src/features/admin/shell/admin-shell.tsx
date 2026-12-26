import { BackgroundPage } from '@/components/background-page';
import styles from './admin-shell.module.scss';

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BackgroundPage variant="global" />
      <div className={styles.shell}>{children}</div>
    </>
  );
}
