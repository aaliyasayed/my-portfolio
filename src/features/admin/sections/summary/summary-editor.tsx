'use client';

import type { HeroSummaryModalData, HeroSummaryProjectType, PortfolioData } from '@/lib/types';
import { DEFAULT_SUMMARY_MODAL } from '@/lib/portfolio-defaults';
import {
  Field,
  FieldRow3,
  SyncNotice,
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

export function SummaryEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const hero = data.hero;
  const modal: HeroSummaryModalData = hero.summaryModal ?? DEFAULT_SUMMARY_MODAL;
  const setModal = (patch: Partial<HeroSummaryModalData>) =>
    onChange({ ...data, hero: { ...hero, summaryModal: { ...modal, ...patch } } });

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
        title="Summary Modal"
        description="Quick summary drawer opened from the Hero Summarise button."
      />

      <BlockHeader title="Modal Copy" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Portrait, badge text, years of experience, location, skill tags, and work history
          timeline auto-sync from <strong>About &amp; Profile</strong>, <strong>Contact</strong>,{' '}
          <strong>Skills &amp; Stack</strong>, and <strong>Experience</strong>.
        </SyncNotice>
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
        <BlockHeader title="Types of Projects Built" count={projectTypes.length} />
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
