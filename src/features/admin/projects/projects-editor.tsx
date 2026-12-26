'use client';

import type { PortfolioData } from '@/lib/types';
import { CheckboxField, Field } from '@/features/admin/components/form-fields';
import { PanelHeader } from '@/features/admin/components/panel';
import type { EditorOnChange } from '@/features/admin/types';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';

export function ProjectsEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const projects = data.projects;
  const setProjects = (patch: Partial<typeof projects>) =>
    onChange({ ...data, projects: { ...projects, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Projects"
        description="Projects page content and route visibility. Add or edit the navbar link under Meta → Navigation (use href /projects)."
      />
      <div className={styles.settingsBlock}>
        <CheckboxField
          label="Projects page enabled"
          checked={projects.visible}
          onChange={(visible) => setProjects({ visible })}
        />
        <Field
          label="Page heading"
          value={projects.heading}
          onChange={(heading) => setProjects({ heading })}
        />
        <Field
          label="Subheading"
          value={projects.subheading}
          onChange={(subheading) => setProjects({ subheading })}
          fullWidth
        />
      </div>
    </div>
  );
}
