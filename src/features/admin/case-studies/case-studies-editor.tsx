'use client';

import type { CaseStudiesPageData, CaseStudyItem, MetricItem, PortfolioData } from '@/lib/types';
import { Button } from '@/components/button';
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

const DEFAULT_CASE_STUDIES: CaseStudiesPageData = {
  visible: true,
  navLabel: 'Case Studies',
  heading: 'Engineering',
  subheading: 'Deep dives into architecture trade-offs, performance profiling, and real-world outcomes.',
  items: [],
};

function emptyCaseStudy(): CaseStudyItem {
  return {
    slug: `case-study-${Date.now()}`,
    title: 'New Case Study',
    subtitle: '',
    category: 'Performance',
    readTime: '5 min read',
    publishedAt: 'Dec 2026',
    featured: true,
    metrics: [],
    tags: [],
    challenge: '',
    approach: '',
    outcome: '',
    bodyHtml: '',
    relatedProjectSlug: '',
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

export function CaseStudiesEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const caseStudies = data.caseStudies ?? DEFAULT_CASE_STUDIES;
  const items = caseStudies.items ?? [];

  const setCaseStudies = (patch: Partial<CaseStudiesPageData>) =>
    onChange({ ...data, caseStudies: { ...caseStudies, ...patch } });

  const studyList = useSortableListState(items, (next) => setCaseStudies({ items: next }));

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

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Case Studies"
        description="Add, edit, or replace case studies shown on the homepage, /case-studies, and /case-studies/[slug]. Remember to click Save changes to persist to D1."
      />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <CheckboxField
          label="Case Studies page enabled"
          checked={caseStudies.visible}
          onChange={(visible) => setCaseStudies({ visible })}
        />
        <FieldRow>
          <Field
            label="Page heading"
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
          label="Subheading"
          value={caseStudies.subheading}
          onChange={(subheading) => setCaseStudies({ subheading })}
          fullWidth
        />
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Case studies" count={items.length} />
        <AddListItemButton label="Add case study" onClick={addItem} />
      </div>

      <SortableList
        ids={studyList.keys}
        onReorder={studyList.handleReorder}
        className={styles.itemList}
      >
        {items.map((item, index) => (
          <SortableListItem
            key={studyList.keys[index]}
            id={studyList.keys[index]}
            dragLabel={`Reorder ${item.title ? item.title : `case study ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.title || `Case Study ${index + 1}`}
                summary={[item.category, item.readTime, item.featured ? 'Featured' : '']
                  .filter(Boolean)
                  .join(' · ')}
                defaultOpen={index === 0}
                onRemove={() => removeItem(index)}
                removeLabel={`Remove ${item.title || 'case study'}`}
              >
                <div
                  style={{
                    display: 'flex',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <CheckboxField
                    label="Featured on home"
                    checked={!!item.featured}
                    onChange={(featured) => updateItem(index, { featured })}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="compact"
                    onClick={() => replaceItem(index)}
                  >
                    Replace / Clear content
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
                    label="Read time"
                    value={item.readTime}
                    onChange={(readTime) => updateItem(index, { readTime })}
                  />
                  <Field
                    label="Published date"
                    value={item.publishedAt}
                    onChange={(publishedAt) => updateItem(index, { publishedAt })}
                  />
                </FieldRow>
                <TextArea
                  label="Subtitle / Summary"
                  value={item.subtitle}
                  onChange={(subtitle) => updateItem(index, { subtitle })}
                  rows={2}
                />
                <FieldRow>
                  <Field
                    label="Topics / tags (comma-separated)"
                    value={item.tags.join(', ')}
                    onChange={(raw) =>
                      updateItem(index, {
                        tags: raw
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                  <Field
                    label="Related project slug (optional)"
                    value={item.relatedProjectSlug ?? ''}
                    onChange={(relatedProjectSlug) => updateItem(index, { relatedProjectSlug })}
                  />
                </FieldRow>
                <TextArea
                  label="Metrics (one per line, format: Label: Value)"
                  value={formatMetrics(item.metrics)}
                  onChange={(raw) => updateItem(index, { metrics: parseMetrics(raw) })}
                  rows={3}
                  hint="Example: LCP: Priority <img>"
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
                  minHeight={110}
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
        ))}
      </SortableList>
    </div>
  );
}
