'use client';

import type { PortfolioData } from '@/lib/types';
import { emptyAcademicItem, emptyCertificationItem } from '@/features/admin/empty-items';
import {
  BackgroundFields,
  Field,
  FieldRow,
  MediaField,
  RichTextField,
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
import { academicSummary, certificationSummary } from '@/features/admin/summaries';

export function EducationEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const education = data.education;
  const setEdu = (patch: Partial<typeof education>) =>
    onChange({ ...data, education: { ...education, ...patch } });
  const academics = education.academics;
  const certifications = education.certifications;
  const academicList = useSortableListState(academics, (next) => setEdu({ academics: next }));
  const certificationList = useSortableListState(certifications, (next) => setEdu({ certifications: next }));

  const addAcademic = () => {
    academicList.prepend();
    setEdu({ academics: [emptyAcademicItem(), ...academics] });
  };

  const addCertification = () => {
    certificationList.prepend();
    setEdu({ certifications: [emptyCertificationItem(), ...certifications] });
  };

  return (
    <div className={styles.panel}>
      <PanelHeader title="Education" description="Academics, certifications, and section headings." />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <BackgroundFields
          background={education.background}
          onChange={(background) => setEdu({ background })}
          highlighted={education.highlighted}
          onHighlightedChange={(highlighted) => setEdu({ highlighted })}
        />
        <FieldRow>
          <Field label="Kicker heading" value={education.heading} onChange={(heading) => setEdu({ heading })} />
          <Field label="Subheading" value={education.subheading} onChange={(subheading) => setEdu({ subheading })} />
        </FieldRow>
        <FieldRow>
          <Field
            label="Display heading (primary)"
            value={education.displayHeadingPrimary ?? ''}
            placeholder="Grounded in"
            onChange={(displayHeadingPrimary) => setEdu({ displayHeadingPrimary })}
          />
          <Field
            label="Display heading (muted)"
            value={education.displayHeadingMuted ?? ''}
            placeholder="Fundamentals."
            onChange={(displayHeadingMuted) => setEdu({ displayHeadingMuted })}
          />
        </FieldRow>
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Academics" count={academics.length} />
        <AddListItemButton label="Add academic" onClick={addAcademic} />
      </div>
      <SortableList ids={academicList.keys} onReorder={academicList.handleReorder} className={styles.itemList}>
        {academics.map((item, index) => (
          <SortableListItem
            key={academicList.keys[index]}
            id={academicList.keys[index]}
            dragLabel={`Reorder ${item.school ? `academic at ${item.school}` : `academic ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.school ? `${item.degree || 'Degree'} — ${item.school}` : `Academic ${index + 1}`}
                summary={academicSummary(item)}
                defaultOpen={index === 0}
                onRemove={() => {
                  academicList.removeAt(index);
                  setEdu({ academics: academics.filter((_, i) => i !== index) });
                }}
                removeLabel="Remove"
              >
                <FieldRow>
                  <Field
                    label="Degree"
                    value={item.degree}
                    onChange={(degree) => {
                      const next = [...academics];
                      next[index] = { ...item, degree };
                      setEdu({ academics: next });
                    }}
                  />
                  <Field
                    label="School"
                    value={item.school}
                    onChange={(school) => {
                      const next = [...academics];
                      next[index] = { ...item, school };
                      setEdu({ academics: next });
                    }}
                  />
                </FieldRow>
                <FieldRow>
                  <Field
                    label="Level label"
                    value={item.level ?? ''}
                    placeholder={index === 0 ? 'Postgraduate' : 'Undergraduate'}
                    onChange={(level) => {
                      const next = [...academics];
                      next[index] = { ...item, level };
                      setEdu({ academics: next });
                    }}
                  />
                  <Field
                    label="Date range"
                    value={item.dateRange}
                    onChange={(dateRange) => {
                      const next = [...academics];
                      next[index] = { ...item, dateRange };
                      setEdu({ academics: next });
                    }}
                  />
                </FieldRow>
                <TagChipsInput
                  label="Coursework"
                  items={item.coursework ?? []}
                  onChange={(coursework) => {
                    const next = [...academics];
                    next[index] = { ...item, coursework };
                    setEdu({ academics: next });
                  }}
                />
                <RichTextField
                  label="Highlights"
                  value={item.highlights ?? ''}
                  onChange={(highlights) => {
                    const next = [...academics];
                    next[index] = { ...item, highlights };
                    setEdu({ academics: next });
                  }}
                  minHeight={140}
                  hint="Bold, lists, and links are supported on the public site."
                />
              </CollapsibleGroup>
            )}
          </SortableListItem>
        ))}
      </SortableList>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Certifications" count={certifications.length} />
        <AddListItemButton label="Add certification" onClick={addCertification} />
      </div>
      <SortableList
        ids={certificationList.keys}
        onReorder={certificationList.handleReorder}
        className={styles.itemList}
      >
        {certifications.map((item, index) => (
          <SortableListItem
            key={certificationList.keys[index]}
            id={certificationList.keys[index]}
            dragLabel={`Reorder ${item.name || `certification ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.name || `Certification ${index + 1}`}
                summary={certificationSummary(item)}
                defaultOpen={index === 0}
                onRemove={() => {
                  certificationList.removeAt(index);
                  setEdu({ certifications: certifications.filter((_, i) => i !== index) });
                }}
                removeLabel="Remove certification"
              >
                <FieldRow>
                  <Field
                    label="Name"
                    value={item.name}
                    onChange={(name) => {
                      const next = [...certifications];
                      next[index] = { ...item, name };
                      setEdu({ certifications: next });
                    }}
                  />
                  <Field
                    label="Issuer"
                    value={item.issuer}
                    onChange={(issuer) => {
                      const next = [...certifications];
                      next[index] = { ...item, issuer };
                      setEdu({ certifications: next });
                    }}
                  />
                </FieldRow>
                <FieldRow>
                  <Field
                    label="Issue date"
                    value={item.issueDate}
                    onChange={(issueDate) => {
                      const next = [...certifications];
                      next[index] = { ...item, issueDate };
                      setEdu({ certifications: next });
                    }}
                  />
                  <Field
                    label="Credential ID"
                    value={item.credentialId}
                    onChange={(credentialId) => {
                      const next = [...certifications];
                      next[index] = { ...item, credentialId };
                      setEdu({ certifications: next });
                    }}
                  />
                </FieldRow>
                <MediaField
                  label="Logo"
                  value={item.logoUrl ?? ''}
                  onChange={(logoUrl) => {
                    const next = [...certifications];
                    next[index] = { ...item, logoUrl };
                    setEdu({ certifications: next });
                  }}
                  folder="logos"
                />
                <Field
                  label="Credential URL"
                  value={item.credentialUrl ?? ''}
                  fullWidth
                  onChange={(credentialUrl) => {
                    const next = [...certifications];
                    next[index] = { ...item, credentialUrl };
                    setEdu({ certifications: next });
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
