'use client';

import type { PortfolioData } from '@/lib/types';
import { emptySkillItem } from '@/features/admin/empty-items';
import {
  BackgroundFields,
  Field,
  FieldRow,
  NumberField,
  RichTextField,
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
import { skillSummary } from '@/features/admin/summaries';

export function SkillsEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const skills = data.skills;
  const setSkills = (patch: Partial<typeof skills>) => onChange({ ...data, skills: { ...skills, ...patch } });
  const items = skills.items;
  const skillList = useSortableListState(items, (next) => setSkills({ items: next }));

  const addSkill = () => {
    skillList.prepend();
    setSkills({ items: [emptySkillItem(), ...items] });
  };

  return (
    <div className={styles.panel}>
      <PanelHeader title="Skills" description="Section heading and individual skill entries." />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <BackgroundFields
          background={skills.background}
          onChange={(background) => setSkills({ background })}
          highlighted={skills.highlighted}
          onHighlightedChange={(highlighted) => setSkills({ highlighted })}
        />
        <FieldRow>
          <Field label="Heading" value={skills.heading} onChange={(heading) => setSkills({ heading })} />
          <Field label="Subheading" value={skills.subheading} onChange={(subheading) => setSkills({ subheading })} />
        </FieldRow>
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Skills" count={items.length} />
        <AddListItemButton label="Add skill" onClick={addSkill} />
      </div>
      <SortableList ids={skillList.keys} onReorder={skillList.handleReorder} className={styles.itemList}>
      {items.map((item, index) => (
        <SortableListItem
          key={skillList.keys[index]}
          id={skillList.keys[index]}
          dragLabel={`Reorder ${item.title || `skill ${index + 1}`}`}
        >
          {(dragHandle) => (
        <CollapsibleGroup
          dragHandle={dragHandle}
          title={item.title || `Skill ${index + 1}`}
          summary={skillSummary(item)}
          defaultOpen={index === 0}
          onRemove={() => {
            skillList.removeAt(index);
            setSkills({ items: items.filter((_, i) => i !== index) });
          }}
          removeLabel="Remove skill"
        >
          <FieldRow>
            <Field
              label="Title"
              value={item.title}
              onChange={(title) => {
                const next = [...items];
                next[index] = { ...item, title };
                setSkills({ items: next });
              }}
            />
            <NumberField
              label="Percentage"
              value={item.percentage}
              min={0}
              max={100}
              onChange={(percentage) => {
                const next = [...items];
                next[index] = { ...item, percentage };
                setSkills({ items: next });
              }}
            />
          </FieldRow>
          <Field
            label="Subtitle"
            value={item.subtitle}
            fullWidth
            onChange={(subtitle) => {
              const next = [...items];
              next[index] = { ...item, subtitle };
              setSkills({ items: next });
            }}
          />
          <RichTextField
            label="Description"
            value={item.description ?? ''}
            onChange={(description) => {
              const next = [...items];
              next[index] = { ...item, description };
              setSkills({ items: next });
            }}
            minHeight={120}
          />
        </CollapsibleGroup>
          )}
        </SortableListItem>
      ))}
      </SortableList>
    </div>
  );
}
