'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { PortfolioData, ProjectItem } from '@/lib/types';
import { Loader } from '@/components/loader';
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
import { AdminSubpageLayout } from '@/features/admin/components/subpage-layout';
import layoutStyles from '@/features/admin/components/subpage-layout/admin-subpage-layout.module.scss';
import shellStyles from '@/features/admin/shell/admin-shell.module.scss';
import { emptyProjectItem } from '@/features/admin/empty-items';
import { slugify } from '@/features/admin/lib/slugify';

export interface ProjectDetailEditorProps {
  mode: 'create' | 'edit';
  slug?: string;
}

export function ProjectDetailEditor({ mode, slug }: ProjectDetailEditorProps) {
  const router = useRouter();
  const decodedSlug = useMemo(
    () => (slug ? decodeURIComponent(slug) : ''),
    [slug],
  );

  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [itemIndex, setItemIndex] = useState<number>(-1);
  const [draft, setDraft] = useState<ProjectItem | null>(null);
  const [savedItem, setSavedItem] = useState<ProjectItem | null>(null);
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
        const items = json.projects.items ?? [];

        if (mode === 'create') {
          const fresh = emptyProjectItem();
          setDraft(fresh);
          setSavedItem(fresh);
        } else {
          const idx = items.findIndex((p) => p.slug === decodedSlug);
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
          setError(err instanceof Error ? err.message : 'Failed to load project');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [decodedSlug, mode]);

  const skillSuggestions = useMemo(
    () => (portfolio?.skills.orbitSkills ?? []).map((s) => s.name),
    [portfolio?.skills.orbitSkills],
  );

  const isDirty = useMemo(() => {
    if (!draft || !savedItem) return false;
    return JSON.stringify(draft) !== JSON.stringify(savedItem);
  }, [draft, savedItem]);

  const duplicateSlug = useMemo(() => {
    if (!portfolio || !draft) return false;
    const candidate = draft.slug.trim();
    if (!candidate) return false;
    const items = portfolio.projects.items ?? [];
    return items.some((item, idx) => idx !== itemIndex && item.slug.trim() === candidate);
  }, [draft, itemIndex, portfolio]);

  const updateDraft = (patch: Partial<ProjectItem>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const handleSave = useCallback(async () => {
    if (!portfolio || !draft || saving) return;

    const trimmedTitle = draft.title.trim();
    if (!trimmedTitle) {
      setError('Project title is required.');
      return;
    }

    const resolvedSlug = slugify(draft.slug.trim() || trimmedTitle);
    if (!resolvedSlug) {
      setError('A valid URL slug is required.');
      return;
    }

    const existingItems = portfolio.projects.items ?? [];
    if (existingItems.some((p, idx) => idx !== itemIndex && p.slug.trim() === resolvedSlug)) {
      setError(`Slug "${resolvedSlug}" is already used by another project.`);
      return;
    }

    const nextItem: ProjectItem = { ...draft, title: trimmedTitle, slug: resolvedSlug };
    const nextItems =
      mode === 'create'
        ? [nextItem, ...existingItems]
        : existingItems.map((p, idx) => (idx === itemIndex ? nextItem : p));

    setSaving(true);
    setError(null);
    setToast(null);

    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections: {
            projects: { ...portfolio.projects, items: nextItems },
          },
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Save failed');

      setPortfolio({
        ...portfolio,
        projects: { ...portfolio.projects, items: nextItems },
      });
      setDraft(nextItem);
      setSavedItem(nextItem);

      if (mode === 'create') {
        setToast('Project created.');
        router.replace(`/admin/projects/${encodeURIComponent(nextItem.slug)}`);
      } else if (nextItem.slug !== decodedSlug) {
        setToast('Project saved.');
        router.replace(`/admin/projects/${encodeURIComponent(nextItem.slug)}`);
      } else {
        setToast('Project saved.');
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

    const existingItems = portfolio.projects.items ?? [];
    const nextItems = existingItems.filter((_, idx) => idx !== itemIndex);

    setSaving(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sections: {
            projects: { ...portfolio.projects, items: nextItems },
          },
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? 'Delete failed');

      router.push('/admin?tab=projects');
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
              {notFound ? 'Project not found' : 'Could not load project'}
            </h1>
            <p className={layoutStyles.stateText}>
              {notFound
                ? `No project matches slug "${decodedSlug}". It may have been renamed or deleted.`
                : (error ?? 'Please try again from the Projects dashboard.')}
            </p>
            <Link href="/admin?tab=projects" className={layoutStyles.footerBackBtn}>
              ← Back to Projects
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const statusLabel = mode === 'create' ? 'New' : isDirty ? 'Unsaved' : 'Saved';
  const liveHref =
    mode === 'edit' && savedItem?.slug
      ? `/projects/${encodeURIComponent(savedItem.slug)}`
      : undefined;

  return (
    <AdminSubpageLayout
      backHref="/admin?tab=projects"
      backLabel="Projects"
      title={mode === 'create' ? 'New Project' : draft.title || 'Untitled Project'}
      statusLabel={statusLabel}
      liveHref={liveHref}
      saving={saving}
      dirty={isDirty}
      saveLabel={mode === 'create' ? 'Create Project' : 'Save Changes'}
      error={error}
      toast={toast}
      onDismissToast={dismissToast}
      onSave={() => void handleSave()}
      onDiscard={handleDiscard}
      onDelete={mode === 'edit' ? () => void handleDelete() : undefined}
      deleteLabel={`Delete ${draft.title || 'project'}`}
      deleteConfirmMessage={`Delete "${draft.title || 'this project'}"? This will remove it from the live site immediately.`}
    >
      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Basics &amp; Identity</h2>
          <p className={layoutStyles.sectionCardHint}>Displayed on cards and /projects/[slug]</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <CheckboxField
            label="Featured on homepage rail"
            checked={Boolean(draft.featured)}
            onChange={(featured) => updateDraft({ featured })}
          />
          <FieldRow>
            <Field
              label="Title"
              value={draft.title}
              onChange={(title) => updateDraft({ title })}
            />
            <Field
              label="Slug (URL: /projects/[slug])"
              value={draft.slug}
              hint={
                duplicateSlug
                  ? 'Warning: duplicate slug detected. Each project must have a unique URL slug.'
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
              label="Year"
              value={draft.year}
              onChange={(year) => updateDraft({ year })}
            />
            <Field
              label="Role"
              value={draft.role}
              onChange={(role) => updateDraft({ role })}
            />
          </FieldRow3>
          <Field
            label="Tagline"
            value={draft.tagline}
            onChange={(tagline) => updateDraft({ tagline })}
            fullWidth
          />
          <TextArea
            label="Summary (shown on index cards)"
            value={draft.summary}
            onChange={(summary) => updateDraft({ summary })}
            rows={3}
          />
        </div>
      </section>

      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Media &amp; Links</h2>
          <p className={layoutStyles.sectionCardHint}>Cover preview and external references</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <MediaField
            label="Cover image"
            value={draft.coverImage ?? ''}
            onChange={(coverImage) => updateDraft({ coverImage })}
            folder="projects"
          />
          <FieldRow>
            <Field
              label="Live URL"
              value={draft.liveUrl ?? ''}
              onChange={(liveUrl) => updateDraft({ liveUrl })}
            />
            <Field
              label="Repository URL"
              value={draft.repoUrl ?? ''}
              onChange={(repoUrl) => updateDraft({ repoUrl })}
            />
          </FieldRow>
        </div>
      </section>

      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Tech Stack &amp; Metrics</h2>
          <p className={layoutStyles.sectionCardHint}>Skills power filters and card chips</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <TagChipsInput
            label="Tech stack"
            items={draft.techStack}
            suggestions={skillSuggestions}
            onChange={(techStack) => updateDraft({ techStack })}
          />
          <MetricsListEditor
            label="Key metrics"
            items={draft.metrics ?? []}
            onChange={(metrics) => updateDraft({ metrics })}
          />
        </div>
      </section>

      <section className={layoutStyles.sectionCard}>
        <div className={layoutStyles.sectionCardHead}>
          <h2 className={layoutStyles.sectionCardTitle}>Case Narrative</h2>
          <p className={layoutStyles.sectionCardHint}>Structured sections for the project detail page</p>
        </div>
        <div className={layoutStyles.fieldGrid}>
          <RichTextField
            label="01 / Challenge"
            value={draft.challenge ?? ''}
            onChange={(challenge) => updateDraft({ challenge })}
            minHeight={120}
          />
          <RichTextField
            label="02 / Architecture & Approach"
            value={draft.architecture ?? ''}
            onChange={(architecture) => updateDraft({ architecture })}
            minHeight={120}
          />
          <RichTextField
            label="03 / Outcome"
            value={draft.outcome ?? ''}
            onChange={(outcome) => updateDraft({ outcome })}
            minHeight={120}
          />
        </div>
      </section>
    </AdminSubpageLayout>
  );
}
