'use client';

import type { PortfolioData } from '@/lib/types';
import { emptyJobItem } from '@/features/admin/empty-items';
import {
  BackgroundFields,
  Field,
  FieldRow,
  FieldRow3,
  MediaField,
  RichTextField,
  SyncNotice,
  TagChipsInput,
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
import { jobSummary } from '@/features/admin/summaries';

export function ExperienceEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const experience = data.experience;
  const setExp = (patch: Partial<typeof experience>) =>
    onChange({ ...data, experience: { ...experience, ...patch } });
  const jobs = experience.jobs;
  const jobList = useSortableListState(jobs, (next) => setExp({ jobs: next }));

  const addJob = () => {
    jobList.prepend();
    setExp({ jobs: [emptyJobItem(), ...jobs] });
  };

  const removeJob = (index: number) => {
    jobList.removeAt(index);
    setExp({ jobs: jobs.filter((_, i) => i !== index) });
  };

  const skillSuggestions = (data.skills.orbitSkills ?? []).map((s) => s.name);

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Experience"
        description="Single work history source for Experience rows, detail modals, Hero snapshot, and Summary Modal."
      />
      <BlockHeader title="Section Headings" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Jobs added here automatically feed the <strong>Hero Teams strip</strong>,{' '}
          <strong>Hero Summary Modal timeline</strong>, and <strong>Impact Metrics</strong> company
          summary.
        </SyncNotice>
        <BackgroundFields
          background={experience.background}
          onChange={(background) => setExp({ background })}
          highlighted={experience.highlighted}
          onHighlightedChange={(highlighted) => setExp({ highlighted })}
        />
        <FieldRow>
          <Field label="Kicker heading" value={experience.heading} onChange={(heading) => setExp({ heading })} />
          <Field label="Subheading" value={experience.subheading} onChange={(subheading) => setExp({ subheading })} />
        </FieldRow>
        <FieldRow3>
          <Field
            label="Display heading (primary)"
            value={experience.displayHeadingPrimary ?? ''}
            placeholder="Career Journey"
            onChange={(displayHeadingPrimary) => setExp({ displayHeadingPrimary })}
          />
          <Field
            label="Display heading (muted)"
            value={experience.displayHeadingMuted ?? ''}
            placeholder="2018 —"
            onChange={(displayHeadingMuted) => setExp({ displayHeadingMuted })}
          />
          <Field
            label="Display accent (italic pink)"
            value={experience.displayHeadingAccent ?? ''}
            placeholder="Present."
            onChange={(displayHeadingAccent) => setExp({ displayHeadingAccent })}
          />
        </FieldRow3>
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Jobs" count={jobs.length} />
        <AddListItemButton label="Add job" onClick={addJob} />
      </div>
      <SortableList ids={jobList.keys} onReorder={jobList.handleReorder} className={styles.itemList}>
        {jobs.map((job, index) => (
          <SortableListItem
            key={jobList.keys[index]}
            id={jobList.keys[index]}
            dragLabel={`Reorder ${job.company ? `job at ${job.company}` : `job ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={job.company ? `${job.title || 'Role'} · ${job.company}` : `Job ${index + 1}`}
                summary={jobSummary(job)}
                defaultOpen={index === 0}
                onRemove={() => removeJob(index)}
                removeLabel="Remove job"
              >
                <FieldRow>
                  <Field
                    label="Title"
                    value={job.title}
                    onChange={(title) => {
                      const next = [...jobs];
                      next[index] = { ...job, title };
                      setExp({ jobs: next });
                    }}
                  />
                  <Field
                    label="Company"
                    value={job.company}
                    onChange={(company) => {
                      const next = [...jobs];
                      next[index] = { ...job, company };
                      setExp({ jobs: next });
                    }}
                  />
                </FieldRow>
                <MediaField
                  label="Company logo"
                  value={job.logoUrl ?? ''}
                  onChange={(logoUrl) => {
                    const next = [...jobs];
                    next[index] = { ...job, logoUrl };
                    setExp({ jobs: next });
                  }}
                  folder="logos"
                />
                <FieldRow3>
                  <Field
                    label="Employment type"
                    value={job.employmentType ?? ''}
                    placeholder="Full-time"
                    onChange={(employmentType) => {
                      const next = [...jobs];
                      next[index] = { ...job, employmentType };
                      setExp({ jobs: next });
                    }}
                  />
                  <Field
                    label="Date range"
                    value={job.dateRange}
                    placeholder="2024 — Present"
                    onChange={(dateRange) => {
                      const next = [...jobs];
                      next[index] = { ...job, dateRange };
                      setExp({ jobs: next });
                    }}
                  />
                  <Field
                    label="Location"
                    value={job.location ?? ''}
                    placeholder="Remote"
                    onChange={(location) => {
                      const next = [...jobs];
                      next[index] = { ...job, location };
                      setExp({ jobs: next });
                    }}
                  />
                </FieldRow3>
                <RichTextField
                  label="Description"
                  value={job.description}
                  onChange={(description) => {
                    const next = [...jobs];
                    next[index] = { ...job, description };
                    setExp({ jobs: next });
                  }}
                  minHeight={180}
                  hint="Use bullet lists for responsibilities and measurable impact."
                />
                <TagChipsInput
                  label="Skills & technologies"
                  items={job.skills}
                  suggestions={skillSuggestions}
                  onChange={(jobSkills) => {
                    const next = [...jobs];
                    next[index] = { ...job, skills: jobSkills };
                    setExp({ jobs: next });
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
