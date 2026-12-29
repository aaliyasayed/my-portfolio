'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import type { PortfolioData, ProjectItem } from '@/lib/types';
import {
  CheckboxField,
  Field,
  FieldRow,
  FieldRow3,
  TextArea,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader } from '@/features/admin/components/panel';
import { CollapsibleGroup } from '@/features/admin/components/collapsible-group';
import { CrudItemRow } from '@/features/admin/components/crud-item-row';
import { SortableList, SortableListItem } from '@/features/admin/components/sortable-list';
import { useSortableListState } from '@/features/admin/hooks/use-sortable-list-state';
import { Button } from '@/components/button';
import type { EditorProps } from '@/features/admin/types';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import crudStyles from '@/features/admin/components/crud-item-row/crud-list.module.scss';

type FilterMode = 'all' | 'featured';

export function ProjectsEditor({ data, onChange, onCommitSection }: EditorProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [busy, setBusy] = useState(false);

  const projects = data.projects;
  const items = useMemo(() => projects.items ?? [], [projects.items]);

  const setProjects = useCallback(
    (patch: Partial<typeof projects>) => {
      onChange({ ...data, projects: { ...projects, ...patch } });
    },
    [data, onChange, projects],
  );

  const commitItems = useCallback(
    async (nextItems: ProjectItem[], toastMessage: string) => {
      const nextData: PortfolioData = {
        ...data,
        projects: { ...projects, items: nextItems },
      };
      if (onCommitSection) {
        setBusy(true);
        try {
          await onCommitSection('projects', nextData, toastMessage);
        } finally {
          setBusy(false);
        }
      } else {
        onChange(nextData);
      }
    },
    [data, onChange, onCommitSection, projects],
  );

  const projectList = useSortableListState(items, (next) => {
    void commitItems(next, 'Project order saved.');
  });

  const duplicateSlugs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const s = item.slug.trim();
      if (!s) continue;
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    return new Set(
      Array.from(counts.entries())
        .filter(([, c]) => c > 1)
        .map(([s]) => s),
    );
  }, [items]);

  const featuredCount = useMemo(() => items.filter((p) => p.featured).length, [items]);

  const query = search.trim().toLowerCase();
  const isFiltered = query.length > 0 || filter !== 'all';

  const visibleEntries = useMemo(() => {
    return items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        if (filter === 'featured' && !item.featured) return false;
        if (!query) return true;
        return (
          item.title.toLowerCase().includes(query) ||
          item.slug.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query) ||
          item.techStack.join(' ').toLowerCase().includes(query)
        );
      });
  }, [filter, items, query]);

  const toggleFeatured = (index: number) => {
    const next = [...items];
    next[index] = { ...next[index], featured: !next[index].featured };
    void commitItems(
      next,
      next[index].featured ? 'Project marked as featured.' : 'Removed project from featured.',
    );
  };

  const removeItem = (index: number) => {
    projectList.removeAt(index);
    const next = items.filter((_, i) => i !== index);
    void commitItems(next, 'Project deleted.');
  };

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
  };

  const settingsSummary = [
    projects.visible ? 'Page live' : 'Page hidden',
    projects.navLabel ? `Nav: ${projects.navLabel}` : '',
    projects.featuredHeadingPrimary ? `Rail: ${projects.featuredHeadingPrimary}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Projects"
        description="Drag to reorder featured work, toggle visibility on the homepage rail, or open any project in its dedicated editor."
      />

      <div className={crudStyles.settingsWrap}>
        <CollapsibleGroup
          title="Index & Homepage Settings"
          summary={settingsSummary}
          defaultOpen={false}
        >
          <div className={crudStyles.settingsGrid}>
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
        </CollapsibleGroup>
      </div>

      <BlockHeader title="All Projects" count={items.length} />

      <div className={crudStyles.toolbar}>
        <div className={crudStyles.toolbarControls}>
          <input
            type="search"
            className={crudStyles.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, category, tech…"
            aria-label="Filter projects"
          />
          <div className={crudStyles.filterGroup} role="group" aria-label="Filter by status">
            <button
              type="button"
              className={`${crudStyles.filterBtn} ${filter === 'all' ? crudStyles.filterBtnActive : ''}`}
              aria-pressed={filter === 'all'}
              onClick={() => setFilter('all')}
            >
              All ({items.length})
            </button>
            <button
              type="button"
              className={`${crudStyles.filterBtn} ${filter === 'featured' ? crudStyles.filterBtnActive : ''}`}
              aria-pressed={filter === 'featured'}
              onClick={() => setFilter('featured')}
            >
              Featured ({featuredCount})
            </button>
          </div>
        </div>
        <Link href="/admin/projects/new" className={crudStyles.createBtn}>
          + New Project
        </Link>
      </div>

      {isFiltered && (
        <div className={crudStyles.hintBanner}>
          <span>Clear search/filter to reorder items.</span>
          <button type="button" className={crudStyles.hintAction} onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}

      {items.length === 0 ? (
        <div className={crudStyles.emptyState}>
          <p className={crudStyles.emptyTitle}>No projects yet</p>
          <p className={crudStyles.emptyText}>
            Create your first project to populate the homepage Featured Projects rail and /projects index.
          </p>
          <Link href="/admin/projects/new" className={crudStyles.createBtn}>
            + New Project
          </Link>
        </div>
      ) : visibleEntries.length === 0 ? (
        <div className={crudStyles.emptyState}>
          <p className={crudStyles.emptyTitle}>No matching projects</p>
          <p className={crudStyles.emptyText}>
            No projects match your current search or filter criteria.
          </p>
          <Button type="button" variant="secondary" size="compact" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : isFiltered ? (
        <div className={crudStyles.plainList}>
          {visibleEntries.map(({ item, index }) => {
            const editHref = `/admin/projects/${encodeURIComponent(item.slug)}`;
            const liveHref = item.slug ? `/projects/${encodeURIComponent(item.slug)}` : undefined;
            const isDuplicate = duplicateSlugs.has(item.slug.trim());

            return (
              <CrudItemRow
                key={projectList.keys[index]}
                title={item.title}
                slug={item.slug}
                meta={[item.category, item.year]}
                tags={item.techStack}
                thumbnail={item.coverImage}
                featured={Boolean(item.featured)}
                duplicateSlug={isDuplicate}
                editHref={editHref}
                liveHref={liveHref}
                onToggleFeatured={() => toggleFeatured(index)}
                onDelete={() => removeItem(index)}
                deleteLabel={`Delete ${item.title || 'project'}`}
                disabled={busy}
              />
            );
          })}
        </div>
      ) : (
        <SortableList
          ids={projectList.keys}
          onReorder={projectList.handleReorder}
          className={styles.itemList}
        >
          {items.map((item, index) => {
            const editHref = `/admin/projects/${encodeURIComponent(item.slug)}`;
            const liveHref = item.slug ? `/projects/${encodeURIComponent(item.slug)}` : undefined;
            const isDuplicate = duplicateSlugs.has(item.slug.trim());

            return (
              <SortableListItem
                key={projectList.keys[index]}
                id={projectList.keys[index]}
                dragLabel={`Reorder ${item.title ? item.title : `project ${index + 1}`}`}
              >
                {(dragHandle) => (
                  <CrudItemRow
                    dragHandle={dragHandle}
                    title={item.title}
                    slug={item.slug}
                    meta={[item.category, item.year]}
                    tags={item.techStack}
                    thumbnail={item.coverImage}
                    featured={Boolean(item.featured)}
                    duplicateSlug={isDuplicate}
                    editHref={editHref}
                    liveHref={liveHref}
                    onToggleFeatured={() => toggleFeatured(index)}
                    onDelete={() => removeItem(index)}
                    deleteLabel={`Delete ${item.title || 'project'}`}
                    disabled={busy}
                  />
                )}
              </SortableListItem>
            );
          })}
        </SortableList>
      )}
    </div>
  );
}
