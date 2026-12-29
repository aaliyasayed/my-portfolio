'use client';

import type { PortfolioData } from '@/lib/types';
import {
  Field,
  FieldRow,
  FieldRow3,
  MediaField,
  RichTextField,
  SyncNotice,
  TagChipsInput,
  TextArea,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader, SectionDivider } from '@/features/admin/components/panel';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function AboutEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const about = data.about;
  const setAbout = (patch: Partial<typeof about>) => onChange({ ...data, about: { ...about, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="About & Profile"
        description="Single profile source for your bio, years of experience, portrait, manifesto, regional resumes, and social links."
      />
      <BlockHeader title="Shared Profile" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Years of experience, career start year, portrait, badge text, and social links entered
          here automatically populate the <strong>Hero</strong>, <strong>Summary Modal</strong>,{' '}
          <strong>Impact Metrics</strong>, and <strong>Contact</strong> sections.
        </SyncNotice>
        <FieldRow>
          <Field label="Section kicker heading" value={about.heading} onChange={(heading) => setAbout({ heading })} />
          <Field
            label="Portrait badge text"
            value={about.badgeText ?? ''}
            placeholder="Co-Founder · Mentigo.app"
            hint="Shown on both About portrait and Summary Modal."
            onChange={(badgeText) => setAbout({ badgeText })}
          />
        </FieldRow>
        <FieldRow3>
          <Field
            label="Years of experience"
            value={about.yearsOfExperience ?? ''}
            placeholder="8+"
            onChange={(yearsOfExperience) => setAbout({ yearsOfExperience })}
          />
          <Field
            label="Career start year"
            value={about.careerStartYear ?? ''}
            placeholder="2018"
            onChange={(careerStartYear) => setAbout({ careerStartYear })}
          />
          <Field
            label="Years label"
            value={about.yearsLabel ?? ''}
            placeholder="Experience"
            onChange={(yearsLabel) => setAbout({ yearsLabel })}
          />
        </FieldRow3>
        <MediaField label="Photo" value={about.imageUrl} onChange={(imageUrl) => setAbout({ imageUrl })} folder="photos" />
      </div>

      <SectionDivider />
      <BlockHeader title="Manifesto & Bio" />
      <div className={styles.settingsBlock}>
        <TextArea
          label="Scroll-lit Manifesto"
          rows={3}
          value={about.manifestoText ?? ''}
          hint="Use {years} for the dark years pill and {highlight} for the pink pill."
          onChange={(manifestoText) => setAbout({ manifestoText })}
        />
        <Field
          label="Manifesto pink highlight pill"
          value={about.manifestoHighlight ?? ''}
          placeholder="Full-Stack"
          onChange={(manifestoHighlight) => setAbout({ manifestoHighlight })}
          fullWidth
        />
        <RichTextField
          label="About bio content"
          value={about.aboutContent}
          onChange={(aboutContent) => setAbout({ aboutContent })}
          minHeight={180}
          hint="Bold, lists, and links are supported on the public site."
        />
        <TagChipsInput
          label="Role & focus tags"
          items={about.titleTags}
          onChange={(titleTags) => setAbout({ titleTags })}
          placeholder="Add tag and press Enter…"
        />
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
      </div>

      <SectionDivider />
      <BlockHeader title="Regional Resumes (Auto-detected by Location)" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Visitors from <strong>UAE (AE)</strong> automatically see the UAE resume; all other
          visitors see the <strong>India / Default</strong> resume via Cloudflare{' '}
          <code>cf-ipcountry</code>. Test locally with <code>?country=AE</code> or{' '}
          <code>?country=IN</code>.
        </SyncNotice>
        <MediaField
          label="Resume PDF (India / Default)"
          value={about.resumeUrl}
          onChange={(resumeUrl) => setAbout({ resumeUrl })}
          folder="resumes"
        />
        <MediaField
          label="Resume PDF (UAE)"
          value={about.resumeUrlUae ?? ''}
          onChange={(resumeUrlUae) => setAbout({ resumeUrlUae })}
          folder="resumes"
          hint="Optional. Falls back to India / Default resume if left blank."
        />
      </div>

      <SectionDivider />
      <BlockHeader title="Social Links (shared with Contact & JSON-LD)" />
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
