'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { CaseStudyItem, PortfolioData } from '@/lib/types';
import { DEFAULT_CASE_STUDIES_FALLBACK } from '@/lib/portfolio-defaults';
import { Button } from '@/components/button';
import { Loader } from '@/components/loader';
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
import { AdminSubpageLayout } from '@/features/admin/components/subpage-layout';
import layoutStyles from '@/features/admin/components/subpage-layout/admin-subpage-layout.module.scss';
import shellStyles from '@/features/admin/shell/admin-shell.module.scss';
import { emptyCaseStudyItem } from '@/features/admin/empty-items';
import { slugify } from '@/features/admin/lib/slugify';

export interface CaseStudyDetailEditorProps {
  mode: 'create' | 'edit';
  slug?: string;
}

export function CaseStudyDetailEditor({ mode, slug }: CaseStudyDetailEditorProps) {
  const router = useRouter();
  const decodedSlug = useMemo(
    () => (slug ? decodeURIComponent(slug) : ''),
    [slug],
  );

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [itemIndex, setItemIndex] = useState<number>(-1);
  const [draft, setDraft] = useState<CaseStudyItem | null>(null);
  const [savedItem, setSavedItem] = useState<CaseStudyItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/admin/portfolio', { cache: 'no-store' });
        const json = (await res.json()) as PortfolioData & { error?: string };
        if (!res.ok) throw new Error(json.error ?? 'Failed to load portfolio');
        if (cancelled) return;

        setPortfolio(json);
        const caseStudies = json.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK;
        const items = caseStudies.items ?? [];

        if (mode === 'create') {
          const fresh = emptyCaseStudyItem();
          setDraft(fresh);
          setSavedItem(fresh);
        } else {
          const idx = items.findIndex((c) => c.slug === decodedSlug);
          if (idx < 0) {
            setNotFound(true);
          } else {
            setItemIndex(idx);
            setDraft(items[idx]);
            setSavedItem(items[idx]);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load case study');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [decodedSlug, mode]);

  const relatedProjectOptions = useMemo(
    () => [
      { value: '', label: 'None' },
      ...(portfolio?.projects.items ?? []).map((p) => ({
        value: p.slug,
        label: p.title || p.slug,
      })),
    ],
    [portfolio?.projects.items],
  );

  const isDirty = useMemo(() => {
    if (!draft || !savedItem) return false;
    return JSON.stringify(draft) !== JSON.stringify(savedItem);
  }, [draft, savedItem]);

  const duplicateSlug = useMemo(() => {
    if (!portfolio || !draft) return false;
    const candidate = draft.slug.trim();
    if (!candidate) return false;
    const items = (portfolio.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK).items ?? [];
    return items.some((item, idx) => idx !== itemIndex && item.slug.trim() === candidate);
  }, [draft, itemIndex, portfolio]);

  const updateDraft = (patch: Partial<CaseStudyItem>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const clearContent = () => {
    if (!draft) return;
    setDraft({
      ...emptyCaseStudyItem(),
      slug: draft.slug,
      title: '',
      subtitle: '',
      featured: draft.featured,
    });
  };

  const handleSave = useCallback(async () => {
    if (!portfolio || !draft || saving) return;

    const trimmedTitle = draft.title.trim();
    if (!trimmedTitle) {
      setError('Case study title is required.');
      return;
    }

    const resolvedSlug = slugify(draft.slug.trim() || trimmedTitle);
    if (!resolvedSlug) {
      setError('A valid URL slug is required.');
      return;
    }

    const caseStudies = portfolio.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK;
    const existingItems = caseStudies.items ?? [];
    if (existingItems.some((c, idx) => idx !== itemIndex && c.slug.trim() === resolvedSlug)) {
      setError(`Slug "${resolvedSlug}" is already used by another case study.`);
      return;
    }

    const nextItem: CaseStudyItem = { ...draft, title: trimmedTitle, slug: resolvedSlug };
    const nextItems =
      mode === 'create'
        ? [nextItem, ...existingItems]
        : existingItems.map((c, idx) => (idx === itemIndex ? nextItem : c));

    setSaving(true);
    setError(null);
    setToast(null);

    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections: {
            caseStudies: { ...caseStudies, items: nextItems },
          },
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Save failed');

      setPortfolio({
        ...portfolio,
        caseStudies: { ...caseStudies, items: nextItems },
      });
      setDraft(nextItem);
      setSavedItem(nextItem);

      if (mode === 'create') {
        setToast('Case study created.');
        router.replace(`/admin/case-studies/${encodeURIComponent(nextItem.slug)}`);
      } else if (nextItem.slug !== decodedSlug) {
        setToast('Case study saved.');
        router.replace(`/admin/case-studies/${encodeURIComponent(nextItem.slug)}`);
      } else {
        setToast('Case study saved.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }, [decodedSlug, draft, itemIndex, mode, portfolio, router, saving]);

  const handleDiscard = useCallback(() => {
    if (!savedItem) return;
    setDraft(savedItem);
    setError(null);
    setToast('Unsaved changes discarded.');
  }, [savedItem]);

  const handleDelete = useCallback(async () => {
    if (!portfolio || itemIndex < 0 || saving) return;

    const caseStudies = portfolio.caseStudies ?? DEFAULT_CASE_STUDIES_FALLBACK;
    const existingItems = caseStudies.items ?? [];
    const nextItems = existingItems.filter((_, idx) => idx !== itemIndex);

    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections: {
            caseStudies: { ...caseStudies, items: nextItems },
          },
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Delete failed');

      router.push('/admin?tab=caseStudies');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      setSaving(false);
    }
  }, [itemIndex, portfolio, router, saving]);

  if (loading) {
    return (
      <div className={shellStyles.loadingWrap}>
        <Loader fullPage={false} />
      </div>
    );
  }

  if (notFound || !draft || !portfolio) {
    return (
      <div className={layoutStyles.page}>
        <main className={layoutStyles.main}>
          <div className={layoutStyles.stateCard}>
            <h1 className={layoutStyles.stateTitle}>
              {notFound ? 'Case study not found' : 'Could not load case study'}
            </h1>
            <p className={layoutStyles.stateText}>
              {notFound
                ? `No case study matches slug "${decodedSlug}". It may have been renamed or deleted.`
                : (error ?? 'Please try again from the Case Studies dashboard.')}
            </p>
            <Link href="/admin?tab=caseStudies" className={layoutStyles.footerBackBtn}>
              ← Back to Case Studies
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const statusLabel = mode === 'create' ? 'New' : isDirty ? 'Unsaved' : 'Saved';
  const liveHref =
    mode === 'edit' && savedItem?.slug
      ? `/case-studies/${encodeURIComponent(savedItem.slug)}`
      : undefined;

  return (
    <AdminSubpageLayout
      backHref="/admin?tab=caseStudies"
      backLabel="Case Studies"
      title={mode === 'create' ? 'New Case Study' : draft.title || 'Untitled Case Study'}
      statusLabel={statusLabel}
      liveHref={liveHref}
      saving={saving}
      dirty={isDirty}
      saveLabel={mode === 'create' ? 'Create Case Study' : 'Save Changes'}
      error={error}
      toast={toast}
      onDismissToast={dismissToast}
      onSave={() => void handleSave()}
      onDiscard={handleDiscard}
      onDelete={mode === 'edit' ? () => void handleDelete() : undefined}
      deleteLabel={`Delete ${draft.title || 'case study'}`}
      deleteConfirmMessage={`Delete "${draft.title || 'this case study'}"? This will remove it from the live site immediately.`}
    >
      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Basics &amp; Identity</h2>
          <p className={layoutStyles.sectionCardHint}>Displayed in the homepage trace and /case-studies/[slug]</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <div className={layoutStyles.inlineActionRow}>
            <CheckboxField
              label="Featured on homepage trace"
              checked={Boolean(draft.featured)}
              onChange={(featured) => updateDraft({ featured })}
            />
            {mode === 'edit' && (
              <Button
                type="button"
                variant="secondary"
                size="compact"
                onClick={clearContent}
              >
                Clear content
              </Button>
            )}
          </div>
          <FieldRow>
            <Field
              label="Title"
              value={draft.title}
              onChange={(title) => updateDraft({ title })}
            />
            <Field
              label="Slug (URL: /case-studies/[slug])"
              value={draft.slug}
              hint={
                duplicateSlug
                  ? 'Warning: duplicate slug detected. Each case study must have a unique URL slug.'
                  : undefined
              }
              action={
                <button
                  type="button"
                  className={layoutStyles.textActionBtn}
                  onClick={() => updateDraft({ slug: slugify(draft.title) })}
                >
                  Generate from title
                </button>
              }
              onChange={(nextSlug) => updateDraft({ slug: slugify(nextSlug) })}
            />
          </FieldRow>
          <FieldRow3>
            <Field
              label="Category"
              value={draft.category}
              onChange={(category) => updateDraft({ category })}
            />
            <Field
              label="Read time"
              value={draft.readTime}
              onChange={(readTime) => updateDraft({ readTime })}
            />
            <Field
              label="Published date"
              value={draft.publishedAt}
              onChange={(publishedAt) => updateDraft({ publishedAt })}
            />
          </FieldRow3>
          <TextArea
            label="Subtitle / Summary"
            value={draft.subtitle}
            onChange={(subtitle) => updateDraft({ subtitle })}
            rows={3}
          />
        </div>
      </section>

      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Media, Tags &amp; Relation</h2>
          <p className={layoutStyles.sectionCardHint}>Cover preview, topics, and linked project</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <MediaField
            label="Cover image"
            value={draft.coverImage ?? ''}
            onChange={(coverImage) => updateDraft({ coverImage })}
            folder="case-studies"
          />
          <FieldRow>
            <TagChipsInput
              label="Topics / tags"
              items={draft.tags}
              fullWidth={false}
              onChange={(tags) => updateDraft({ tags })}
            />
            <SelectField
              label="Related project"
              value={draft.relatedProjectSlug ?? ''}
              options={relatedProjectOptions}
              onChange={(relatedProjectSlug) => updateDraft({ relatedProjectSlug })}
            />
          </FieldRow>
        </div>
      </section>

      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Key Metrics</h2>
          <p className={layoutStyles.sectionCardHint}>Quantified outcomes displayed on cards and headers</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <MetricsListEditor
            label="Key metrics"
            items={draft.metrics ?? []}
            onChange={(metrics) => updateDraft({ metrics })}
          />
        </div>
      </section>

      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Deep Dive Narrative</h2>
          <p className={layoutStyles.sectionCardHint}>Engineering breakdown and optional extended body</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <RichTextField
            label="01 / Challenge"
            value={draft.challenge ?? ''}
            onChange={(challenge) => updateDraft({ challenge })}
            minHeight={120}
          />
          <RichTextField
            label="02 / Approach & Engineering"
            value={draft.approach ?? ''}
            onChange={(approach) => updateDraft({ approach })}
            minHeight={150}
            hint="Tip: use a numbered list (<li><strong>Step:</strong> detail</li>) to drive the homepage cascade trace cards."
          />
          <RichTextField
            label="03 / Outcome & Takeaways"
            value={draft.outcome ?? ''}
            onChange={(outcome) => updateDraft({ outcome })}
            minHeight={120}
          />
          <RichTextField
            label="Deep Dive Body (optional HTML)"
            value={draft.bodyHtml ?? ''}
            onChange={(bodyHtml) => updateDraft({ bodyHtml })}
            minHeight={160}
          />
        </div>
      </section>
    </AdminSubpageLayout>
  );
}
