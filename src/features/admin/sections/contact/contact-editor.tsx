'use client';

import type { PortfolioData } from '@/lib/types';
import {
  BackgroundFields,
  Field,
  FieldRow,
  NestedGroup,
  RichTextField,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader, SectionDivider } from '@/features/admin/components/panel';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function ContactEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const contact = data.contact;
  const setContact = (patch: Partial<typeof contact>) =>
    onChange({ ...data, contact: { ...contact, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader title="Contact" description="Contact details and form copy." />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <BackgroundFields
          background={contact.background}
          onChange={(background) => setContact({ background })}
          highlighted={contact.highlighted}
          onHighlightedChange={(highlighted) => setContact({ highlighted })}
        />
      </div>
      <SectionDivider />
      <BlockHeader title="Get in touch" />
      <div className={styles.settingsBlock}>
        <FieldRow>
          <Field label="Heading" value={contact.heading} onChange={(heading) => setContact({ heading })} />
          <Field label="Subheading" value={contact.subheading} onChange={(subheading) => setContact({ subheading })} />
        </FieldRow>
        <Field
          label="Get in touch heading"
          value={contact.getInTouchHeading}
          onChange={(getInTouchHeading) => setContact({ getInTouchHeading })}
        />
        <RichTextField
          label="Get in touch text"
          value={contact.getInTouchText}
          onChange={(getInTouchText) => setContact({ getInTouchText })}
          minHeight={140}
        />
      </div>

      <SectionDivider />
      <BlockHeader title="Contact details" />
      <div className={styles.settingsBlock}>
        <FieldRow>
          <Field label="Email" value={contact.email} onChange={(email) => setContact({ email })} type="email" />
          <Field label="Location" value={contact.location ?? ''} onChange={(location) => setContact({ location })} />
        </FieldRow>
        <RichTextField
          label="Phone"
          value={contact.phone ?? ''}
          onChange={(phone) => setContact({ phone })}
          minHeight={100}
          hint="Use line breaks or links for multiple numbers."
        />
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
