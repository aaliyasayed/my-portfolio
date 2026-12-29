'use client';

import { useMemo, useState } from 'react';
import type { CaseStudiesPageData, CaseStudyItem, PortfolioData } from '@/lib/types';
import { DEFAULT_CASE_STUDIES_FALLBACK } from '@/lib/portfolio-defaults';
import { Button } from '@/components/button';
import {
  CheckboxField,
  Field,
  FieldRow,
  FieldRow3,
  MediaField,
  MetricsListEditor,
  RichTextField,
  SelectField,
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

function emptyCaseStudy(): CaseStudyItem {
  return {
    slug: `case-study-${Date.now()}`,
    title: 'New Case Study',
    subtitle: '',
    category: 'Performance',
    readTime: '5 min read',
    publishedAt: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
    featured: false,
    coverImage: '',
    metrics: [],
    tags: [],
    challenge: '',
    approach: '',
    outcome: '',
    bodyHtml: '',
    relatedProjectSlug: '',
  };
}

export function CaseStudiesEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const [search, setSearch] = useState('');
  const caseStudies = data.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK;
  const items = useMemo(() => caseStudies.items ?? [], [caseStudies.items]);

  const setCaseStudies = (patch: Partial<CaseStudiesPageData>) =>
    onChange({ ...data, caseStudies: { ...caseStudies, ...patch } });

  const studyList = useSortableListState(items, (next) => setCaseStudies({ items: next }));

  const duplicateSlugs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      const s = item.slug.trim();
      if (!s) continue;
      counts.set(s, (counts.get(s) ?? 0) + 1);
    }
    return new Set(Array.from(counts.entries()).filter(([, c]) => c > 1).map(([s]) => s));
  }, [items]);

  const relatedProjectOptions = useMemo(
    () => [
      { value: '', label: 'None' },
      ...(data.projects.items ?? []).map((p) => ({
        value: p.slug,
        label: p.title || p.slug,
      })),
    ],
    [data.projects.items],
  );

  const updateItem = (index: number, patch: Partial<CaseStudyItem>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    setCaseStudies({ items: next });
  };

  const replaceItem = (index: number) => {
    const current = items[index];
    const next = [...items];
    next[index] = {
      ...emptyCaseStudy(),
      slug: current.slug,
      title: '',
      subtitle: '',
      featured: current.featured,
    };
    setCaseStudies({ items: next });
  };

  const addItem = () => {
    studyList.prepend();
    setCaseStudies({ items: [emptyCaseStudy(), ...items] });
  };

  const removeItem = (index: number) => {
    studyList.removeAt(index);
    setCaseStudies({ items: items.filter((_, i) => i !== index) });
  };

  const query = search.trim().toLowerCase();

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Case Studies"
        description="Manage engineering deep dives shown in the homepage trace, /case-studies, and /case-studies/[slug]."
      />
      <BlockHeader title="Index & Homepage Trace Settings" />
      <div className={styles.settingsBlock}>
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

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Case studies" count={items.length} />
        <FieldRow>
          <AddListItemButton label="Add case study" onClick={addItem} />
          <Field
            label="Filter case studies"
            value={search}
            placeholder="Search title, category, tag…"
            onChange={setSearch}
          />
        </FieldRow>
      </div>

      <SortableList
        ids={studyList.keys}
        onReorder={studyList.handleReorder}
        className={styles.itemList}
      >
        {items.map((item, index) => {
          if (
            query &&
            !item.title.toLowerCase().includes(query) &&
            !item.category.toLowerCase().includes(query) &&
            !item.tags.join(' ').toLowerCase().includes(query)
          ) {
            return null;
          }
          const isDuplicate = duplicateSlugs.has(item.slug.trim());

          return (
            <SortableListItem
              key={studyList.keys[index]}
              id={studyList.keys[index]}
              dragLabel={`Reorder ${item.title ? item.title : `case study ${index + 1}`}`}
            >
              {(dragHandle) => (
                <CollapsibleGroup
                  dragHandle={dragHandle}
                  title={item.title || `Case Study ${index + 1}`}
                  summary={[
                    item.category,
                    item.readTime,
                    item.featured ? 'Featured' : '',
                    isDuplicate ? 'Duplicate slug!' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                  defaultOpen={index === 0}
                  onRemove={() => removeItem(index)}
                  removeLabel={`Remove ${item.title || 'case study'}`}
                >
                  <div
                    style={{
                      gridColumn: '1 / -1',
                      display: 'flex',
                      gap: '0.75rem',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <CheckboxField
                      label="Featured on homepage trace"
                      checked={!!item.featured}
                      onChange={(featured) => updateItem(index, { featured })}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="compact"
                      onClick={() => replaceItem(index)}
                    >
                      Clear content
                    </Button>
                  </div>

                  <FieldRow>
                    <Field
                      label="Title"
                      value={item.title}
                      onChange={(title) => updateItem(index, { title })}
                    />
                    <Field
                      label="Slug (URL: /case-studies/[slug])"
                      value={item.slug}
                      hint={
                        isDuplicate
                          ? 'Warning: duplicate slug detected. Each case study must have a unique URL slug.'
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
                      label="Read time"
                      value={item.readTime}
                      onChange={(readTime) => updateItem(index, { readTime })}
                    />
                    <Field
                      label="Published date"
                      value={item.publishedAt}
                      onChange={(publishedAt) => updateItem(index, { publishedAt })}
                    />
                  </FieldRow3>
                  <TextArea
                    label="Subtitle / Summary"
                    value={item.subtitle}
                    onChange={(subtitle) => updateItem(index, { subtitle })}
                    rows={2}
                  />
                  <MediaField
                    label="Cover image"
                    value={item.coverImage ?? ''}
                    onChange={(coverImage) => updateItem(index, { coverImage })}
                    folder="case-studies"
                  />
                  <FieldRow>
                    <TagChipsInput
                      label="Topics / tags"
                      items={item.tags}
                      fullWidth={false}
                      onChange={(tags) => updateItem(index, { tags })}
                    />
                    <SelectField
                      label="Related project"
                      value={item.relatedProjectSlug ?? ''}
                      options={relatedProjectOptions}
                      onChange={(relatedProjectSlug) => updateItem(index, { relatedProjectSlug })}
                    />
                  </FieldRow>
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
                    label="02 / Approach & Engineering"
                    value={item.approach ?? ''}
                    onChange={(approach) => updateItem(index, { approach })}
                    minHeight={130}
                    hint="Tip: use a numbered list (<li><strong>Step:</strong> detail</li>) to drive the homepage cascade trace cards."
                  />
                  <RichTextField
                    label="03 / Outcome & Takeaways"
                    value={item.outcome ?? ''}
                    onChange={(outcome) => updateItem(index, { outcome })}
                    minHeight={100}
                  />
                  <RichTextField
                    label="Deep Dive Body (optional HTML)"
                    value={item.bodyHtml ?? ''}
                    onChange={(bodyHtml) => updateItem(index, { bodyHtml })}
                    minHeight={140}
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
