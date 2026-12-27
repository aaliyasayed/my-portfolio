import styles from './template.module.scss';

export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return (
    <div className={styles.stage}>
      <div className={styles.sweep} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
