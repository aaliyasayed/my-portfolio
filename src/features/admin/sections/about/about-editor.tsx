'use client';

import type { PortfolioData } from '@/lib/types';
import {
  BackgroundFields,
  Field,
  FieldRow,
  MediaField,
  RichTextField,
  StringListEditor,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader, SectionDivider } from '@/features/admin/components/panel';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function AboutEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const about = data.about;
  const setAbout = (patch: Partial<typeof about>) => onChange({ ...data, about: { ...about, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader title="About" description="Bio, photo, social links, and resume." />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <BackgroundFields
          background={about.background}
          onChange={(background) => setAbout({ background })}
          highlighted={about.highlighted}
          onHighlightedChange={(highlighted) => setAbout({ highlighted })}
        />
        <FieldRow>
          <Field label="Heading" value={about.heading} onChange={(heading) => setAbout({ heading })} />
          <Field label="Subheading" value={about.subheading} onChange={(subheading) => setAbout({ subheading })} />
        </FieldRow>
        <FieldRow>
          <Field
            label="Years of experience"
            value={about.yearsOfExperience ?? ''}
            onChange={(yearsOfExperience) => setAbout({ yearsOfExperience })}
          />
          <Field label="Years label" value={about.yearsLabel ?? ''} onChange={(yearsLabel) => setAbout({ yearsLabel })} />
        </FieldRow>
        <MediaField label="Photo" value={about.imageUrl} onChange={(imageUrl) => setAbout({ imageUrl })} folder="photos" />
        <RichTextField
          label="About content"
          value={about.aboutContent}
          onChange={(aboutContent) => setAbout({ aboutContent })}
          minHeight={200}
          hint="Bold, lists, and links are supported on the public site."
        />
        <StringListEditor label="Title tags" items={about.titleTags} onChange={(titleTags) => setAbout({ titleTags })} />
        <FieldRow>
          <Field
            label="Contact button text"
            value={about.contactButtonText}
            onChange={(contactButtonText) => setAbout({ contactButtonText })}
          />
          <Field
            label="Resume button text"
            value={about.resumeButtonText}
            onChange={(resumeButtonText) => setAbout({ resumeButtonText })}
          />
        </FieldRow>
        <MediaField label="Resume URL" value={about.resumeUrl} onChange={(resumeUrl) => setAbout({ resumeUrl })} folder="resumes" />
      </div>
      <SectionDivider />
      <BlockHeader title="Social links" />
      <div className={styles.settingsBlock}>
        <FieldRow>
          <Field label="LinkedIn" value={about.linkedin ?? ''} onChange={(linkedin) => setAbout({ linkedin })} />
          <Field label="GitHub" value={about.github ?? ''} onChange={(github) => setAbout({ github })} />
        </FieldRow>
        <FieldRow>
          <Field label="CodePen" value={about.codepen ?? ''} onChange={(codepen) => setAbout({ codepen })} />
          <Field
            label="WhatsApp number"
            value={about.whatsappNumber ?? ''}
            onChange={(whatsappNumber) => setAbout({ whatsappNumber })}
          />
        </FieldRow>
        <Field
          label="WhatsApp message"
          value={about.whatsappMessage ?? ''}
          onChange={(whatsappMessage) => setAbout({ whatsappMessage })}
          fullWidth
        />
      </div>
    </div>
  );
}
