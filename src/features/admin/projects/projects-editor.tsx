'use client';

import { useMemo, useState } from 'react';
import type { PortfolioData, ProjectItem } from '@/lib/types';
import {
  CheckboxField,
  Field,
  FieldRow,
  FieldRow3,
  MediaField,
  MetricsListEditor,
  RichTextField,
  TagChipsInput,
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
    coverImage: '',
    liveUrl: '',
    repoUrl: '',
    metrics: [],
    techStack: [],
    challenge: '',
    architecture: '',
    outcome: '',
  };
}

export function ProjectsEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const [search, setSearch] = useState('');
  const projects = data.projects;
  const items = useMemo(() => projects.items ?? [], [projects.items]);

  const setProjects = (patch: Partial<typeof projects>) =>
    onChange({ ...data, projects: { ...projects, ...patch } });

  const projectList = useSortableListState(items, (next) => setProjects({ items: next }));

  const duplicateSlugs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const s = item.slug.trim();
      if (!s) continue;
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    return new Set(Array.from(counts.entries()).filter(([, c]) => c > 1).map(([s]) => s));
  }, [items]);

  const skillSuggestions = useMemo(
    () => (data.skills.orbitSkills ?? []).map((s) => s.name),
    [data.skills.orbitSkills],
  );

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

  const query = search.trim().toLowerCase();

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Projects"
        description="Manage the homepage Featured Projects rail, /projects index, and /projects/[slug] detail pages."
      />
      <BlockHeader title="Index & Homepage Rail Settings" />
      <div className={styles.settingsBlock}>
        <CheckboxField
          label="Projects page enabled"
          checked={projects.visible}
          onChange={(visible) => setProjects({ visible })}
        />
        <FieldRow>
          <Field
            label="Index page heading"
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
          label="Index page subheading"
          value={projects.subheading}
          onChange={(subheading) => setProjects({ subheading })}
          fullWidth
        />
        <FieldRow3>
          <Field
            label="Homepage heading (primary)"
            value={projects.featuredHeadingPrimary ?? ''}
            placeholder="Selected Work"
            onChange={(featuredHeadingPrimary) => setProjects({ featuredHeadingPrimary })}
          />
          <Field
            label="Homepage heading (muted)"
            value={projects.featuredHeadingMuted ?? ''}
            placeholder="Built to Scale."
            onChange={(featuredHeadingMuted) => setProjects({ featuredHeadingMuted })}
          />
          <Field
            label="View all link label"
            value={projects.viewAllLabel ?? ''}
            placeholder="View all projects →"
            onChange={(viewAllLabel) => setProjects({ viewAllLabel })}
          />
        </FieldRow3>
        <TextArea
          label="Homepage rail lead copy"
          rows={2}
          value={projects.featuredLead ?? ''}
          onChange={(featuredLead) => setProjects({ featuredLead })}
        />
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Projects" count={items.length} />
        <FieldRow>
          <AddListItemButton label="Add project" onClick={addItem} />
          <Field
            label="Filter projects"
            value={search}
            placeholder="Search title, category, tech…"
            onChange={setSearch}
          />
        </FieldRow>
      </div>

      <SortableList
        ids={projectList.keys}
        onReorder={projectList.handleReorder}
        className={styles.itemList}
      >
        {items.map((item, index) => {
          if (
            query &&
            !item.title.toLowerCase().includes(query) &&
            !item.category.toLowerCase().includes(query) &&
            !item.techStack.join(' ').toLowerCase().includes(query)
          ) {
            return null;
          }
          const isDuplicate = duplicateSlugs.has(item.slug.trim());

          return (
            <SortableListItem
              key={projectList.keys[index]}
              id={projectList.keys[index]}
              dragLabel={`Reorder ${item.title ? item.title : `project ${index + 1}`}`}
            >
              {(dragHandle) => (
                <CollapsibleGroup
                  dragHandle={dragHandle}
                  title={item.title || `Project ${index + 1}`}
                  summary={[
                    item.category,
                    item.year,
                    item.featured ? 'Featured' : '',
                    isDuplicate ? 'Duplicate slug!' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  defaultOpen={index === 0}
                  onRemove={() => removeItem(index)}
                  removeLabel={`Remove ${item.title || 'project'}`}
                >
                  <CheckboxField
                    label="Featured on homepage rail"
                    checked={!!item.featured}
                    onChange={(featured) => updateItem(index, { featured })}
                  />

                  <FieldRow>
                    <Field
                      label="Title"
                      value={item.title}
                      onChange={(title) => updateItem(index, { title })}
                    />
                    <Field
                      label="Slug (URL: /projects/[slug])"
                      value={item.slug}
                      hint={
                        isDuplicate
                          ? 'Warning: duplicate slug detected. Each project must have a unique URL slug.'
                          : undefined
                      }
                      action={
                        <button
                          type="button"
                          onClick={() => updateItem(index, { slug: slugify(item.title) })}
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: 'var(--color-accent-pink)',
                            fontSize: '0.74rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          Generate from title
                        </button>
                      }
                      onChange={(slug) => updateItem(index, { slug: slugify(slug) })}
                    />
                  </FieldRow>
                  <FieldRow3>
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
                  </FieldRow3>
                  <Field
                    label="Tagline"
                    value={item.tagline}
                    onChange={(tagline) => updateItem(index, { tagline })}
                    fullWidth
                  />
                  <TextArea
                    label="Summary (shown on index cards)"
                    value={item.summary}
                    onChange={(summary) => updateItem(index, { summary })}
                    rows={2}
                  />
                  <MediaField
                    label="Cover image"
                    value={item.coverImage ?? ''}
                    onChange={(coverImage) => updateItem(index, { coverImage })}
                    folder="projects"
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
                  <TagChipsInput
                    label="Tech stack"
                    items={item.techStack}
                    suggestions={skillSuggestions}
                    onChange={(techStack) => updateItem(index, { techStack })}
                  />
                  <MetricsListEditor
                    label="Key metrics"
                    items={item.metrics ?? []}
                    onChange={(metrics) => updateItem(index, { metrics })}
                  />
                  <RichTextField
                    label="01 / Challenge"
                    value={item.challenge ?? ''}
                    onChange={(challenge) => updateItem(index, { challenge })}
                    minHeight={100}
                  />
                  <RichTextField
                    label="02 / Architecture & Approach"
                    value={item.architecture ?? ''}
                    onChange={(architecture) => updateItem(index, { architecture })}
                    minHeight={100}
                  />
                  <RichTextField
                    label="03 / Outcome"
                    value={item.outcome ?? ''}
                    onChange={(outcome) => updateItem(index, { outcome })}
                    minHeight={100}
                  />
                </CollapsibleGroup>
              )}
            </SortableListItem>
          );
        })}
      </SortableList>
    </div>
  );
}
