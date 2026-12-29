'use client';

import { useCallback, useMemo, useState } from 'react';
import Link from 'next/link';
import type { CaseStudiesPageData, CaseStudyItem, PortfolioData } from '@/lib/types';
import { DEFAULT_CASE_STUDIES_FALLBACK } from '@/lib/portfolio-defaults';
import {
  CheckboxField,
  Field,
  FieldRow,
  FieldRow3,
  TagChipsInput,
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

export function CaseStudiesEditor({ data, onChange, onCommitSection }: EditorProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [busy, setBusy] = useState(false);

  const caseStudies = data.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK;
  const items = useMemo(() => caseStudies.items ?? [], [caseStudies.items]);

  const setCaseStudies = useCallback(
    (patch: Partial<CaseStudiesPageData>) => {
      onChange({ ...data, caseStudies: { ...caseStudies, ...patch } });
    },
    [caseStudies, data, onChange],
  );

  const commitItems = useCallback(
    async (nextItems: CaseStudyItem[], toastMessage: string) => {
      const nextData: PortfolioData = {
        ...data,
        caseStudies: { ...caseStudies, items: nextItems },
      };
      if (onCommitSection) {
        setBusy(true);
        try {
          await onCommitSection('caseStudies', nextData, toastMessage);
        } finally {
          setBusy(false);
        }
      } else {
        onChange(nextData);
      }
    },
    [caseStudies, data, onChange, onCommitSection],
  );

  const studyList = useSortableListState(items, (next) => {
    void commitItems(next, 'Case study order saved.');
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

  const featuredCount = useMemo(() => items.filter((c) => c.featured).length, [items]);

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
          item.tags.join(' ').toLowerCase().includes(query)
        );
      });
  }, [filter, items, query]);

  const toggleFeatured = (index: number) => {
    const next = [...items];
    next[index] = { ...next[index], featured: !next[index].featured };
    void commitItems(
      next,
      next[index].featured ? 'Case study marked as featured.' : 'Removed case study from featured.',
    );
  };

  const removeItem = (index: number) => {
    studyList.removeAt(index);
    const next = items.filter((_, i) => i !== index);
    void commitItems(next, 'Case study deleted.');
  };

  const clearFilters = () => {
    setSearch('');
    setFilter('all');
  };

  const settingsSummary = [
    caseStudies.visible ? 'Page live' : 'Page hidden',
    caseStudies.navLabel ? `Nav: ${caseStudies.navLabel}` : '',
    caseStudies.featuredKicker ? `Kicker: ${caseStudies.featuredKicker}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Case Studies"
        description="Drag to reorder engineering deep dives, toggle the featured homepage trace, or open any entry in its dedicated editor."
      />

      <div className={crudStyles.settingsWrap}>
        <CollapsibleGroup
          title="Index & Homepage Settings"
          summary={settingsSummary}
          defaultOpen={false}
        >
          <div className={crudStyles.settingsGrid}>
            <CheckboxField
              label="Case Studies page enabled"
              checked={caseStudies.visible}
              onChange={(visible) => setCaseStudies({ visible })}
            />
            <FieldRow>
              <Field
                label="Index page heading"
                value={caseStudies.heading}
                onChange={(heading) => setCaseStudies({ heading })}
              />
              <Field
                label="Nav label"
                value={caseStudies.navLabel ?? 'Case Studies'}
                onChange={(navLabel) => setCaseStudies({ navLabel })}
              />
            </FieldRow>
            <Field
              label="Index page subheading"
              value={caseStudies.subheading}
              onChange={(subheading) => setCaseStudies({ subheading })}
              fullWidth
            />
            <FieldRow3>
              <Field
                label="Homepage kicker label"
                value={caseStudies.featuredKicker ?? ''}
                placeholder="Featured Case Study"
                onChange={(featuredKicker) => setCaseStudies({ featuredKicker })}
              />
              <Field
                label="Summary bar subtitle"
                value={caseStudies.featuredSummarySub ?? ''}
                placeholder="From audit to production"
                onChange={(featuredSummarySub) => setCaseStudies({ featuredSummarySub })}
              />
              <Field
                label="Read more link label"
                value={caseStudies.readMoreLabel ?? ''}
                placeholder="Read full case study →"
                onChange={(readMoreLabel) => setCaseStudies({ readMoreLabel })}
              />
            </FieldRow3>
            <TagChipsInput
              label="Homepage title highlight terms"
              items={caseStudies.highlightTerms ?? []}
              onChange={(highlightTerms) => setCaseStudies({ highlightTerms })}
              hint="Words matched in the featured title are highlighted in brand pink."
            />
          </div>
        </CollapsibleGroup>
      </div>

      <BlockHeader title="All Case Studies" count={items.length} />

      <div className={crudStyles.toolbar}>
        <div className={crudStyles.toolbarControls}>
          <input
            type="search"
            className={crudStyles.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, category, tag…"
            aria-label="Filter case studies"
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
        <Link href="/admin/case-studies/new" className={crudStyles.createBtn}>
          + New Case Study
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
          <p className={crudStyles.emptyTitle}>No case studies yet</p>
          <p className={crudStyles.emptyText}>
            Create your first case study to power the homepage engineering trace and /case-studies index.
          </p>
          <Link href="/admin/case-studies/new" className={crudStyles.createBtn}>
            + New Case Study
          </Link>
        </div>
      ) : visibleEntries.length === 0 ? (
        <div className={crudStyles.emptyState}>
          <p className={crudStyles.emptyTitle}>No matching case studies</p>
          <p className={crudStyles.emptyText}>
            No case studies match your current search or filter criteria.
          </p>
          <Button type="button" variant="secondary" size="compact" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : isFiltered ? (
        <div className={crudStyles.plainList}>
          {visibleEntries.map(({ item, index }) => {
            const editHref = `/admin/case-studies/${encodeURIComponent(item.slug)}`;
            const liveHref = item.slug
              ? `/case-studies/${encodeURIComponent(item.slug)}`
              : undefined;
            const isDuplicate = duplicateSlugs.has(item.slug.trim());

            return (
              <CrudItemRow
                key={studyList.keys[index]}
                title={item.title}
                slug={item.slug}
                meta={[item.category, item.readTime, item.publishedAt]}
                tags={item.tags}
                thumbnail={item.coverImage}
                featured={Boolean(item.featured)}
                duplicateSlug={isDuplicate}
                editHref={editHref}
                liveHref={liveHref}
                onToggleFeatured={() => toggleFeatured(index)}
                onDelete={() => removeItem(index)}
                deleteLabel={`Delete ${item.title || 'case study'}`}
                disabled={busy}
              />
            );
          })}
        </div>
      ) : (
        <SortableList
          ids={studyList.keys}
          onReorder={studyList.handleReorder}
          className={styles.itemList}
        >
          {items.map((item, index) => {
            const editHref = `/admin/case-studies/${encodeURIComponent(item.slug)}`;
            const liveHref = item.slug
              ? `/case-studies/${encodeURIComponent(item.slug)}`
              : undefined;
            const isDuplicate = duplicateSlugs.has(item.slug.trim());

            return (
              <SortableListItem
                key={studyList.keys[index]}
                id={studyList.keys[index]}
                dragLabel={`Reorder ${item.title ? item.title : `case study ${index + 1}`}`}
              >
                {(dragHandle) => (
                  <CrudItemRow
                    dragHandle={dragHandle}
                    title={item.title}
                    slug={item.slug}
                    meta={[item.category, item.readTime, item.publishedAt]}
                    tags={item.tags}
                    thumbnail={item.coverImage}
                    featured={Boolean(item.featured)}
                    duplicateSlug={isDuplicate}
                    editHref={editHref}
                    liveHref={liveHref}
                    onToggleFeatured={() => toggleFeatured(index)}
                    onDelete={() => removeItem(index)}
                    deleteLabel={`Delete ${item.title || 'case study'}`}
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
