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
  StringListEditor,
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

  return (
    <div className={styles.panel}>
      <PanelHeader title="Experience" description="Work history shown on the portfolio." />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <BackgroundFields
          background={experience.background}
          onChange={(background) => setExp({ background })}
          highlighted={experience.highlighted}
          onHighlightedChange={(highlighted) => setExp({ highlighted })}
        />
        <FieldRow>
          <Field label="Heading" value={experience.heading} onChange={(heading) => setExp({ heading })} />
          <Field label="Subheading" value={experience.subheading} onChange={(subheading) => setExp({ subheading })} />
        </FieldRow>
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
          title={job.company ? `Job at ${job.company}` : `Job ${index + 1}`}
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
            label="Logo"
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
              onChange={(employmentType) => {
                const next = [...jobs];
                next[index] = { ...job, employmentType };
                setExp({ jobs: next });
              }}
            />
            <Field
              label="Date range"
              value={job.dateRange}
              onChange={(dateRange) => {
                const next = [...jobs];
                next[index] = { ...job, dateRange };
                setExp({ jobs: next });
              }}
            />
            <Field
              label="Location"
              value={job.location ?? ''}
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
            hint="Use lists for responsibilities."
          />
          <StringListEditor
            label="Skills tags"
            items={job.skills}
            onChange={(jobSkills) => {
              const next = [...jobs];
              next[index] = { ...job, skills: jobSkills };
              setExp({ jobs: next });
            }}
            addLabel="Add tag"
          />
        </CollapsibleGroup>
          )}
        </SortableListItem>
      ))}
      </SortableList>
    </div>
  );
}
