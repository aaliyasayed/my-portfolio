'use client';

import type { FooterData, PortfolioData } from '@/lib/types';
import { DEFAULT_FOOTER_DATA } from '@/lib/portfolio-defaults';
import {
  Field,
  FieldRow,
  FieldRow3,
  NestedGroup,
  RichTextField,
  SyncNotice,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader, SectionDivider } from '@/features/admin/components/panel';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function ContactEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const contact = data.contact;
  const setContact = (patch: Partial<typeof contact>) =>
    onChange({ ...data, contact: { ...contact, ...patch } });

  const footer: FooterData = contact.footer ?? DEFAULT_FOOTER_DATA;
  const setFooter = (patch: Partial<FooterData>) =>
    setContact({ footer: { ...footer, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Contact & Footer"
        description="Contact details, regional locations (India / UAE), form copy, and closing footer."
      />

      <BlockHeader title="Get in touch" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Location syncs automatically to the <strong>Summary Modal</strong> and{' '}
          <strong>Telemetry Footer</strong> based on visitor country (<code>cf-ipcountry</code>).
          Social links are managed once in <strong>About &amp; Profile</strong>.
        </SyncNotice>
        <FieldRow>
          <Field label="Heading" value={contact.heading} onChange={(heading) => setContact({ heading })} />
          <Field label="Subheading" value={contact.subheading} onChange={(subheading) => setContact({ subheading })} />
        </FieldRow>
        <Field
          label="Get in touch heading"
          value={contact.getInTouchHeading}
          onChange={(getInTouchHeading) => setContact({ getInTouchHeading })}
          fullWidth
        />
        <RichTextField
          label="Get in touch text"
          value={contact.getInTouchText}
          onChange={(getInTouchText) => setContact({ getInTouchText })}
          minHeight={130}
        />
      </div>

      <SectionDivider />
      <BlockHeader title="Contact Details & Regional Location" />
      <div className={styles.settingsBlock}>
        <Field
          label="Email"
          value={contact.email}
          onChange={(email) => setContact({ email })}
          type="email"
          fullWidth
        />
        <FieldRow>
          <Field
            label="Location (India / Default)"
            value={contact.location ?? ''}
            placeholder="Bangalore, India"
            onChange={(location) => setContact({ location })}
          />
          <Field
            label="Location (UAE)"
            value={contact.locationUae ?? ''}
            placeholder="Dubai, UAE"
            hint="Shown automatically to UAE (AE) visitors."
            onChange={(locationUae) => setContact({ locationUae })}
          />
        </FieldRow>
      </div>

      <SectionDivider />
      <BlockHeader title="Closing Footer & Telemetry" />
      <div className={styles.settingsBlock}>
        <FieldRow3>
          <Field
            label="CTA heading (primary)"
            value={footer.ctaHeadingPrimary ?? ''}
            onChange={(ctaHeadingPrimary) => setFooter({ ctaHeadingPrimary })}
          />
          <Field
            label="CTA heading (muted)"
            value={footer.ctaHeadingMuted ?? ''}
            onChange={(ctaHeadingMuted) => setFooter({ ctaHeadingMuted })}
          />
          <Field
            label="CTA accent (italic pink)"
            value={footer.ctaHeadingAccent ?? ''}
            onChange={(ctaHeadingAccent) => setFooter({ ctaHeadingAccent })}
          />
        </FieldRow3>
        <FieldRow3>
          <Field
            label="Primary button label"
            value={footer.primaryCtaLabel ?? ''}
            onChange={(primaryCtaLabel) => setFooter({ primaryCtaLabel })}
          />
          <Field
            label="Secondary button label"
            value={footer.secondaryCtaLabel ?? ''}
            onChange={(secondaryCtaLabel) => setFooter({ secondaryCtaLabel })}
          />
          <Field
            label="Secondary button href"
            value={footer.secondaryCtaHref ?? ''}
            onChange={(secondaryCtaHref) => setFooter({ secondaryCtaHref })}
          />
        </FieldRow3>
        <FieldRow>
          <Field
            label="Telemetry stack badge"
            value={footer.telemetryBadge ?? ''}
            onChange={(telemetryBadge) => setFooter({ telemetryBadge })}
          />
          <Field
            label="Copyright holder name"
            value={footer.copyrightName ?? ''}
            onChange={(copyrightName) => setFooter({ copyrightName })}
          />
        </FieldRow>
      </div>

      <SectionDivider />
      <BlockHeader title="Contact form" />
      <div className={styles.contactFormGroups}>
        <NestedGroup title="Form labels">
          <FieldRow>
            <Field
              label="Name"
              value={contact.formLabels.name}
              onChange={(name) => setContact({ formLabels: { ...contact.formLabels, name } })}
            />
            <Field
              label="Email"
              value={contact.formLabels.email}
              onChange={(email) => setContact({ formLabels: { ...contact.formLabels, email } })}
            />
          </FieldRow>
          <FieldRow>
            <Field
              label="Subject"
              value={contact.formLabels.subject}
              onChange={(subject) => setContact({ formLabels: { ...contact.formLabels, subject } })}
            />
            <Field
              label="Message"
              value={contact.formLabels.message}
              onChange={(message) => setContact({ formLabels: { ...contact.formLabels, message } })}
            />
          </FieldRow>
        </NestedGroup>

        <NestedGroup title="Form buttons">
          <FieldRow>
            <Field
              label="Submit"
              value={contact.formButtons.submit}
              onChange={(submit) => setContact({ formButtons: { ...contact.formButtons, submit } })}
            />
            <Field
              label="Sending"
              value={contact.formButtons.sending}
              onChange={(sending) => setContact({ formButtons: { ...contact.formButtons, sending } })}
            />
          </FieldRow>
        </NestedGroup>

        <NestedGroup title="Success message">
          <FieldRow>
            <Field
              label="Title"
              value={contact.formMessages.success.title}
              onChange={(title) =>
                setContact({
                  formMessages: {
                    ...contact.formMessages,
                    success: { ...contact.formMessages.success, title },
                  },
                })
              }
            />
            <Field
              label="Text"
              value={contact.formMessages.success.text}
              onChange={(text) =>
                setContact({
                  formMessages: {
                    ...contact.formMessages,
                    success: { ...contact.formMessages.success, text },
                  },
                })
              }
            />
          </FieldRow>
        </NestedGroup>

        <NestedGroup title="Error message">
          <FieldRow>
            <Field
              label="Title"
              value={contact.formMessages.error.title}
              onChange={(title) =>
                setContact({
                  formMessages: {
                    ...contact.formMessages,
                    error: { ...contact.formMessages.error, title },
                  },
                })
              }
            />
            <Field
              label="Text"
              value={contact.formMessages.error.text}
              onChange={(text) =>
                setContact({
                  formMessages: {
                    ...contact.formMessages,
                    error: { ...contact.formMessages.error, text },
                  },
                })
              }
            />
          </FieldRow>
        </NestedGroup>
      </div>
    </div>
  );
}
