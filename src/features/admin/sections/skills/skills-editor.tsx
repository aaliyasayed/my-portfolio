'use client';

import { useState } from 'react';
import type {
  OrbitSkillIconId,
  OrbitSkillItem,
  PortfolioData,
  SkillPillarDiagramType,
  SkillPillarItem,
} from '@/lib/types';
import {
  DEFAULT_ORBIT_SKILLS,
  DEFAULT_SKILL_PILLARS,
  ORBIT_ICON_OPTIONS,
} from '@/lib/portfolio-defaults';
import { emptySkillItem } from '@/features/admin/empty-items';
import {
  BackgroundFields,
  Field,
  FieldRow,
  NumberField,
  RichTextField,
  SelectField,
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
import { skillSummary } from '@/features/admin/summaries';

const DIAGRAM_OPTIONS: Array<{ value: SkillPillarDiagramType; label: string }> = [
  { value: 'architecture', label: 'Architecture flow (Tokens → UI Kit → Apps)' },
  { value: 'performance', label: 'Performance gauge + waveform' },
  { value: 'workflow', label: 'Workflow diagram (Design → A11y → Edge)' },
];

function parseSkillTags(subtitle: string): string[] {
  return (subtitle || '')
    .split(/[•·,]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formatSkillTags(tags: string[]): string {
  return tags
    .map((s) => s.trim())
    .filter(Boolean)
    .join(' • ');
}

export function SkillsEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const [orbitFilter, setOrbitFilter] = useState('');
  const skills = data.skills;
  const setSkills = (patch: Partial<typeof skills>) =>
    onChange({ ...data, skills: { ...skills, ...patch } });

  const orbitSkills: OrbitSkillItem[] = skills.orbitSkills ?? DEFAULT_ORBIT_SKILLS;
  const pillars: SkillPillarItem[] = skills.pillars ?? DEFAULT_SKILL_PILLARS;
  const items = skills.items;

  const orbitList = useSortableListState(orbitSkills, (next) => setSkills({ orbitSkills: next }));
  const pillarList = useSortableListState(pillars, (next) => setSkills({ pillars: next }));
  const skillList = useSortableListState(items, (next) => setSkills({ items: next }));

  const addOrbitSkill = () => {
    orbitList.prepend();
    setSkills({
      orbitSkills: [
        { id: 'react', name: 'New Tool', note: 'New Tool · Short description shown under orbit' },
        ...orbitSkills,
      ],
    });
  };

  const addPillar = () => {
    pillarList.prepend();
    setSkills({
      pillars: [
        { title: 'New Pillar', description: '', diagramType: 'architecture' },
        ...pillars,
      ],
    });
  };

  const addSkill = () => {
    skillList.prepend();
    setSkills({ items: [emptySkillItem(), ...items] });
  };

  const filteredOrbitQuery = orbitFilter.trim().toLowerCase();

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Skills & Stack"
        description="Single source for your Chaos-to-Orbit tools, architecture pillars, and skill domains."
      />

      <BlockHeader title="Section Headings & Copy" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Orbit skills entered here automatically populate the <strong>Chaos → Orbit</strong> stage,
          the <strong>Light Dock row</strong>, the <strong>Hero Core Stack strip</strong>, and the{' '}
          <strong>Hero Summary Modal tags</strong>.
        </SyncNotice>
        <BackgroundFields
          background={skills.background}
          onChange={(background) => setSkills({ background })}
          highlighted={skills.highlighted}
          onHighlightedChange={(highlighted) => setSkills({ highlighted })}
        />
        <FieldRow>
          <Field label="Kicker heading" value={skills.heading} onChange={(heading) => setSkills({ heading })} />
          <Field label="Subheading" value={skills.subheading} onChange={(subheading) => setSkills({ subheading })} />
        </FieldRow>
        <FieldRow>
          <Field
            label="Chaos heading (primary)"
            value={skills.chaosHeadingPrimary ?? ''}
            onChange={(chaosHeadingPrimary) => setSkills({ chaosHeadingPrimary })}
          />
          <Field
            label="Chaos heading (muted)"
            value={skills.chaosHeadingMuted ?? ''}
            onChange={(chaosHeadingMuted) => setSkills({ chaosHeadingMuted })}
          />
        </FieldRow>
        <FieldRow>
          <Field
            label="Orbit heading (primary)"
            value={skills.orbitHeadingPrimary ?? ''}
            onChange={(orbitHeadingPrimary) => setSkills({ orbitHeadingPrimary })}
          />
          <Field
            label="Orbit heading (muted)"
            value={skills.orbitHeadingMuted ?? ''}
            onChange={(orbitHeadingMuted) => setSkills({ orbitHeadingMuted })}
          />
        </FieldRow>
        <FieldRow>
          <Field
            label="Orbit hub title"
            value={skills.hubTitle ?? ''}
            onChange={(hubTitle) => setSkills({ hubTitle })}
          />
          <Field
            label="Orbit hub subtitle"
            value={skills.hubSubtitle ?? ''}
            onChange={(hubSubtitle) => setSkills({ hubSubtitle })}
          />
        </FieldRow>
        <FieldRow>
          <Field
            label="Light section heading (primary)"
            value={skills.lightHeadingPrimary ?? ''}
            onChange={(lightHeadingPrimary) => setSkills({ lightHeadingPrimary })}
          />
          <Field
            label="Light section heading (muted)"
            value={skills.lightHeadingMuted ?? ''}
            onChange={(lightHeadingMuted) => setSkills({ lightHeadingMuted })}
          />
        </FieldRow>
        <TextArea
          label="Light section lead"
          rows={2}
          value={skills.lightLead ?? ''}
          onChange={(lightLead) => setSkills({ lightLead })}
        />
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Orbit & Dock Skills" count={orbitSkills.length} />
        <FieldRow>
          <AddListItemButton label="Add orbit skill" onClick={addOrbitSkill} />
          <Field
            label="Filter tools"
            value={orbitFilter}
            placeholder="Search React, TypeScript…"
            onChange={setOrbitFilter}
          />
        </FieldRow>
      </div>
      <SortableList ids={orbitList.keys} onReorder={orbitList.handleReorder} className={styles.itemList}>
        {orbitSkills.map((item, index) => {
          if (
            filteredOrbitQuery &&
            !item.name.toLowerCase().includes(filteredOrbitQuery) &&
            !item.note.toLowerCase().includes(filteredOrbitQuery)
          ) {
            return null;
          }
          return (
            <SortableListItem
              key={orbitList.keys[index]}
              id={orbitList.keys[index]}
              dragLabel={`Reorder ${item.name || `orbit skill ${index + 1}`}`}
            >
              {(dragHandle) => (
                <CollapsibleGroup
                  dragHandle={dragHandle}
                  title={item.name || `Tool ${index + 1}`}
                  summary={`Icon: ${item.id} · ${item.note.slice(0, 48)}`}
                  defaultOpen={false}
                  onRemove={() => {
                    orbitList.removeAt(index);
                    setSkills({ orbitSkills: orbitSkills.filter((_, i) => i !== index) });
                  }}
                  removeLabel={`Remove ${item.name || 'orbit skill'}`}
                >
                  <FieldRow>
                    <SelectField<OrbitSkillIconId>
                      label="Icon"
                      value={item.id}
                      options={ORBIT_ICON_OPTIONS}
                      onChange={(id) => {
                        const next = [...orbitSkills];
                        next[index] = { ...item, id };
                        setSkills({ orbitSkills: next });
                      }}
                    />
                    <Field
                      label="Display name"
                      value={item.name}
                      onChange={(name) => {
                        const next = [...orbitSkills];
                        next[index] = { ...item, name };
                        setSkills({ orbitSkills: next });
                      }}
                    />
                  </FieldRow>
                  <Field
                    label="Spotlight readout note"
                    value={item.note}
                    fullWidth
                    onChange={(note) => {
                      const next = [...orbitSkills];
                      next[index] = { ...item, note };
                      setSkills({ orbitSkills: next });
                    }}
                  />
                </CollapsibleGroup>
              )}
            </SortableListItem>
          );
        })}
      </SortableList>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Architecture Pillars" count={pillars.length} />
        <AddListItemButton label="Add pillar" onClick={addPillar} />
      </div>
      <SortableList ids={pillarList.keys} onReorder={pillarList.handleReorder} className={styles.itemList}>
        {pillars.map((item, index) => (
          <SortableListItem
            key={pillarList.keys[index]}
            id={pillarList.keys[index]}
            dragLabel={`Reorder ${item.title || `pillar ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.title || `Pillar ${index + 1}`}
                summary={`Diagram: ${item.diagramType}`}
                defaultOpen={index === 0}
                onRemove={() => {
                  pillarList.removeAt(index);
                  setSkills({ pillars: pillars.filter((_, i) => i !== index) });
                }}
                removeLabel={`Remove ${item.title || 'pillar'}`}
              >
                <FieldRow>
                  <Field
                    label="Title"
                    value={item.title}
                    onChange={(title) => {
                      const next = [...pillars];
                      next[index] = { ...item, title };
                      setSkills({ pillars: next });
                    }}
                  />
                  <SelectField
                    label="Diagram graphic"
                    value={item.diagramType}
                    options={DIAGRAM_OPTIONS}
                    onChange={(diagramType) => {
                      const next = [...pillars];
                      next[index] = { ...item, diagramType };
                      setSkills({ pillars: next });
                    }}
                  />
                </FieldRow>
                <TextArea
                  label="Description"
                  rows={2}
                  value={item.description}
                  onChange={(description) => {
                    const next = [...pillars];
                    next[index] = { ...item, description };
                    setSkills({ pillars: next });
                  }}
                />
                {item.diagramType === 'performance' && (
                  <Field
                    label="Gauge metric label"
                    value={item.diagramMetric ?? '95%'}
                    onChange={(diagramMetric) => {
                      const next = [...pillars];
                      next[index] = { ...item, diagramMetric };
                      setSkills({ pillars: next });
                    }}
                  />
                )}
              </CollapsibleGroup>
            )}
          </SortableListItem>
        ))}
      </SortableList>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Skill Domains" count={items.length} />
        <AddListItemButton label="Add domain" onClick={addSkill} />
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
                <TagChipsInput
                  label="Skills / tags"
                  items={parseSkillTags(item.subtitle)}
                  suggestions={orbitSkills.map((s) => s.name)}
                  placeholder="Add skill tag and press Enter…"
                  hint="Saved as bullet-separated tags (•) for full schema compatibility."
                  onChange={(tags) => {
                    const next = [...items];
                    next[index] = { ...item, subtitle: formatSkillTags(tags) };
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
