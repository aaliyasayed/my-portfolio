import type { ProjectsPageData } from '@/lib/types';
import styles from './projects-page.module.scss';

interface ProjectsPageProps {
  projects: ProjectsPageData;
}

export function ProjectsPage({ projects }: ProjectsPageProps) {
  return (
    <main className={styles.main}>
      <div className={styles.content}>
        <h1 className={styles.heading}>{projects.heading}</h1>
        <p className={styles.subheading}>{projects.subheading}</p>
      </div>
    </main>
  );
}
