'use client';

import type { MetricItem, PortfolioData, ProjectItem } from '@/lib/types';
import {
  CheckboxField,
  Field,
  FieldRow,
  RichTextField,
  TextArea,
} from '@/features/admin/components/form-fields';
import {
  AddListItemButton,
  BlockHeader,
  PanelHeader,
  SectionDivider,
} from '@/features/admin/components/panel';
import { CollapsibleGroup } from '@/features/admin/components/collapsible-group';
import { SortableList, SortableListItem } from '@/features/admin/components/sortable-list';
import { useSortableListState } from '@/features/admin/hooks/use-sortable-list-state';
import type { EditorOnChange } from '@/features/admin/types';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

function emptyProject(): ProjectItem {
  return {
    slug: `project-${Date.now()}`,
    title: 'New Project',
    tagline: '',
    summary: '',
    category: 'Web App',
    year: String(new Date().getFullYear()),
    role: 'Frontend Engineer',
    featured: false,
    liveUrl: '',
    repoUrl: '',
    metrics: [],
    techStack: [],
    challenge: '',
    architecture: '',
    outcome: '',
  };
}

function formatMetrics(metrics?: MetricItem[]): string {
  return (metrics ?? []).map((m) => `${m.label}: ${m.value}`).join('\n');
}

function parseMetrics(raw: string): MetricItem[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.indexOf(':');
      if (idx === -1) return { label: line, value: '' };
      return {
        label: line.slice(0, idx).trim(),
        value: line.slice(idx + 1).trim(),
      };
    });
}

export function ProjectsEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const projects = data.projects;
  const items = projects.items ?? [];

  const setProjects = (patch: Partial<typeof projects>) =>
    onChange({ ...data, projects: { ...projects, ...patch } });

  const projectList = useSortableListState(items, (next) => setProjects({ items: next }));

  const updateItem = (index: number, patch: Partial<ProjectItem>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    setProjects({ items: next });
  };

  const addItem = () => {
    projectList.prepend();
    setProjects({ items: [emptyProject(), ...items] });
  };

  const removeItem = (index: number) => {
    projectList.removeAt(index);
    setProjects({ items: items.filter((_, i) => i !== index) });
  };

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Projects"
        description="Manage the /projects index, homepage Featured Projects bento grid, and /projects/[slug] detail pages."
      />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <CheckboxField
          label="Projects page enabled"
          checked={projects.visible}
          onChange={(visible) => setProjects({ visible })}
        />
        <FieldRow>
          <Field
            label="Page heading"
            value={projects.heading}
            onChange={(heading) => setProjects({ heading })}
          />
          <Field
            label="Nav label"
            value={projects.navLabel ?? 'Projects'}
            onChange={(navLabel) => setProjects({ navLabel })}
          />
        </FieldRow>
        <Field
          label="Subheading"
          value={projects.subheading}
          onChange={(subheading) => setProjects({ subheading })}
          fullWidth
        />
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Projects" count={items.length} />
        <AddListItemButton label="Add project" onClick={addItem} />
      </div>

      <SortableList
        ids={projectList.keys}
        onReorder={projectList.handleReorder}
        className={styles.itemList}
      >
        {items.map((item, index) => (
          <SortableListItem
            key={projectList.keys[index]}
            id={projectList.keys[index]}
            dragLabel={`Reorder ${item.title ? item.title : `project ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.title || `Project ${index + 1}`}
                summary={[item.category, item.year, item.featured ? 'Featured' : '']
                  .filter(Boolean)
                  .join(' · ')}
                defaultOpen={index === 0}
                onRemove={() => removeItem(index)}
                removeLabel={`Remove ${item.title || 'project'}`}
              >
                <div style={{ marginBottom: '1rem' }}>
                  <CheckboxField
                    label="Featured on home"
                    checked={!!item.featured}
                    onChange={(featured) => updateItem(index, { featured })}
                  />
                </div>

                <FieldRow>
                  <Field
                    label="Title"
                    value={item.title}
                    onChange={(title) => updateItem(index, { title })}
                  />
                  <Field
                    label="Slug (URL: /projects/[slug])"
                    value={item.slug}
                    onChange={(slug) => updateItem(index, { slug: slugify(slug) })}
                  />
                </FieldRow>
                <FieldRow>
                  <Field
                    label="Category"
                    value={item.category}
                    onChange={(category) => updateItem(index, { category })}
                  />
                  <Field
                    label="Year"
                    value={item.year}
                    onChange={(year) => updateItem(index, { year })}
                  />
                  <Field
                    label="Role"
                    value={item.role}
                    onChange={(role) => updateItem(index, { role })}
                  />
                </FieldRow>
                <Field
                  label="Tagline"
                  value={item.tagline}
                  onChange={(tagline) => updateItem(index, { tagline })}
                  fullWidth
                />
                <TextArea
                  label="Summary (shown on cards)"
                  value={item.summary}
                  onChange={(summary) => updateItem(index, { summary })}
                  rows={2}
                />
                <FieldRow>
                  <Field
                    label="Live URL"
                    value={item.liveUrl ?? ''}
                    onChange={(liveUrl) => updateItem(index, { liveUrl })}
                  />
                  <Field
                    label="Repository URL"
                    value={item.repoUrl ?? ''}
                    onChange={(repoUrl) => updateItem(index, { repoUrl })}
                  />
                </FieldRow>
                <Field
                  label="Tech stack (comma-separated)"
                  value={item.techStack.join(', ')}
                  onChange={(raw) =>
                    updateItem(index, {
                      techStack: raw
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  fullWidth
                />
                <TextArea
                  label="Metrics (one per line, format: Label: Value)"
                  value={formatMetrics(item.metrics)}
                  onChange={(raw) => updateItem(index, { metrics: parseMetrics(raw) })}
                  rows={3}
                  hint="Example: Stack: Next.js 16"
                />
                <RichTextField
                  label="Challenge"
                  value={item.challenge ?? ''}
                  onChange={(challenge) => updateItem(index, { challenge })}
                  minHeight={100}
                />
                <RichTextField
                  label="Architecture & Approach"
                  value={item.architecture ?? ''}
                  onChange={(architecture) => updateItem(index, { architecture })}
                  minHeight={100}
                />
                <RichTextField
                  label="Outcome"
                  value={item.outcome ?? ''}
                  onChange={(outcome) => updateItem(index, { outcome })}
                  minHeight={100}
                />
              </CollapsibleGroup>
            )}
          </SortableListItem>
        ))}
      </SortableList>
    </div>
  );
}
