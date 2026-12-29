'use client';

import type { HeroSummaryModalData, HeroSummaryProjectType, PortfolioData } from '@/lib/types';
import { DEFAULT_FLIP_WORDS, DEFAULT_SUMMARY_MODAL } from '@/lib/portfolio-defaults';
import {
  BackgroundFields,
  Field,
  FieldRow,
  FieldRow3,
  RichTextField,
  SyncNotice,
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
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function HeroEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const hero = data.hero;
  const setHero = (patch: Partial<typeof hero>) => onChange({ ...data, hero: { ...hero, ...patch } });

  const modal: HeroSummaryModalData = hero.summaryModal ?? DEFAULT_SUMMARY_MODAL;
  const setModal = (patch: Partial<HeroSummaryModalData>) =>
    setHero({ summaryModal: { ...modal, ...patch } });

  const projectTypes: HeroSummaryProjectType[] = modal.projectTypes ?? [];
  const typeList = useSortableListState(projectTypes, (next) =>
    setModal({ projectTypes: next }),
  );

  const addProjectType = () => {
    typeList.prepend();
    setModal({
      projectTypes: [{ title: 'New Project Type', description: '' }, ...projectTypes],
    });
  };

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Hero & Summary"
        description="Opening hero headline, rotating accent words, CTAs, and the quick summary drawer."
      />

      <BlockHeader title="Hero Content" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Snapshot strip stats (Years, Start Year, Teams, Core Stack) and Summary Modal timeline
          auto-sync from <strong>About &amp; Profile</strong>, <strong>Experience</strong>, and{' '}
          <strong>Skills &amp; Stack</strong>.
        </SyncNotice>
        <BackgroundFields
          background={hero.background}
          onChange={(background) => setHero({ background })}
          highlighted={hero.highlighted}
          onHighlightedChange={(highlighted) => setHero({ highlighted })}
          folder="bgs"
        />
        <FieldRow3>
          <Field
            label="Greeting pill"
            value={hero.greeting}
            placeholder="Hi, I'm Aliya"
            onChange={(greeting) => setHero({ greeting })}
          />
          <Field
            label="Role badge"
            value={hero.roleBadge ?? ''}
            placeholder="Senior Engineer"
            onChange={(roleBadge) => setHero({ roleBadge })}
          />
          <Field
            label="Full name (SEO / Schema)"
            value={hero.heading}
            onChange={(heading) => setHero({ heading })}
          />
        </FieldRow3>
        <Field
          label="Headline prefix"
          value={hero.headlinePrefix ?? ''}
          placeholder="Designing and shipping interfaces with"
          onChange={(headlinePrefix) => setHero({ headlinePrefix })}
          fullWidth
        />
        <TagChipsInput
          label="Rotating flip words (shown at end of headline)"
          items={hero.flipWords ?? DEFAULT_FLIP_WORDS}
          onChange={(flipWords) => setHero({ flipWords })}
          placeholder="e.g. clarity."
        />
        <RichTextField
          label="Lead description"
          value={hero.description ?? ''}
          onChange={(description) => setHero({ description })}
          minHeight={130}
        />
        <FieldRow>
          <Field
            label="Summary button label"
            value={hero.summaryButtonText ?? ''}
            placeholder="Summarise"
            onChange={(summaryButtonText) => setHero({ summaryButtonText })}
          />
          <Field
            label="Scroll button label"
            value={hero.scrollText}
            placeholder="Scroll Down"
            onChange={(scrollText) => setHero({ scrollText })}
          />
        </FieldRow>
      </div>

      <SectionDivider />
      <BlockHeader title="Hero Summary Modal" />
      <div className={styles.settingsBlock}>
        <FieldRow3>
          <Field
            label="Modal kicker"
            value={modal.kicker ?? ''}
            placeholder="Quick Summary"
            onChange={(kicker) => setModal({ kicker })}
          />
          <Field
            label="Title primary"
            value={modal.titlePrimary ?? ''}
            placeholder="Work Experience &"
            onChange={(titlePrimary) => setModal({ titlePrimary })}
          />
          <Field
            label="Title accent (italic pink)"
            value={modal.titleAccent ?? ''}
            placeholder="Craft."
            onChange={(titleAccent) => setModal({ titleAccent })}
          />
        </FieldRow3>
        <TextArea
          label="Modal lead copy"
          rows={2}
          value={modal.lead ?? ''}
          hint="Supports {years} token from About & Profile."
          onChange={(lead) => setModal({ lead })}
        />
        <Field
          label="Modal CTA button label"
          value={modal.ctaLabel ?? ''}
          placeholder="Read Full Portfolio"
          onChange={(ctaLabel) => setModal({ ctaLabel })}
          fullWidth
        />
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Summary Modal — Project Types" count={projectTypes.length} />
        <AddListItemButton label="Add project type" onClick={addProjectType} />
      </div>
      <SortableList
        ids={typeList.keys}
        onReorder={typeList.handleReorder}
        className={styles.itemList}
      >
        {projectTypes.map((item, index) => (
          <SortableListItem
            key={typeList.keys[index]}
            id={typeList.keys[index]}
            dragLabel={`Reorder ${item.title || `project type ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.title || `Project type ${index + 1}`}
                summary={item.description.slice(0, 64)}
                defaultOpen={index === 0}
                onRemove={() => {
                  typeList.removeAt(index);
                  setModal({ projectTypes: projectTypes.filter((_, i) => i !== index) });
                }}
                removeLabel="Remove project type"
              >
                <Field
                  label="Title"
                  value={item.title}
                  fullWidth
                  onChange={(title) => {
                    const next = [...projectTypes];
                    next[index] = { ...item, title };
                    setModal({ projectTypes: next });
                  }}
                />
                <TextArea
                  label="Description"
                  rows={2}
                  value={item.description}
                  onChange={(description) => {
                    const next = [...projectTypes];
                    next[index] = { ...item, description };
                    setModal({ projectTypes: next });
                  }}
                />
              </CollapsibleGroup>
            )}
          </SortableListItem>
        ))}
      </SortableList>
    </div>
  );
}
