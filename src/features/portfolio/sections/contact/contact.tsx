'use client';

import { useState } from 'react';
import classNames from 'classnames';
import { Section } from '@/components/section';
import { Card } from '@/components/card';
import { SocialButtons } from '@/components/social-buttons';
import { Button } from '@/components/button';
import { useTracking } from '@/hooks/use-tracking';
import { SECTION_IDS } from '@/constants';
import { HtmlContent } from '@/components/html-content';
import type { AboutItem, ContactData } from '@/lib/types';
import styles from './contact.module.scss';

interface ContactProps {
  contact: ContactData;
  about: AboutItem;
}

export const Contact = ({ contact, about }: ContactProps) => {
  const { trackCtaClick } = useTracking();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [formErrors, setFormErrors] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    let valid = true;
    const errors = { ...formErrors };

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
      valid = false;
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
      valid = false;
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
      valid = false;
    }

    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
      valid = false;
    } else if (formData.subject.trim().length < 3) {
      errors.subject = 'Subject must be at least 3 characters';
      valid = false;
    }

    if (!formData.message.trim()) {
      errors.message = 'Message is required';
      valid = false;
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters';
      valid = false;
    }

    setFormErrors(errors);
    return valid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    trackCtaClick('contact-form-submit', 'form');

    if (!validateForm()) {
      return;
    }

    setFormStatus('loading');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error || 'Failed to send message');
      }

      setFormStatus('success');

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      setFormStatus('error');
    } finally {
      setTimeout(() => {
        setFormStatus('idle');
      }, 5000);
    }
  };

  return (
    <Section
      id={SECTION_IDS.CONTACT}
      title={contact.heading}
      subtitle={contact.subheading}
      titleAlign="left"
      background={contact.background}
      highlighted={!!contact.highlighted}
    >
      <div className={styles.contactContent}>
        <div className={classNames(styles.contactInfo)}>
          <h3>{contact.getInTouchHeading}</h3>
          <HtmlContent html={contact.getInTouchText} className={styles.getInTouchText} />

          <div className={styles.infoItem}>
            <div className={styles.infoIcon}>
              <img src="/icons/email_black.svg" alt="Email" />
            </div>
            <div>
              <h4>Email</h4>
              <p>{contact.email}</p>
            </div>
          </div>

          {contact.phone && (
            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <img src="/icons/phone.svg" alt="Phone" />
              </div>
              <div>
                <h4>Phone</h4>
                <HtmlContent html={contact.phone} as="p" />
              </div>
            </div>
          )}

          {contact.location && (
            <div className={styles.infoItem}>
              <div className={styles.infoIcon}>
                <img src="/icons/location.svg" alt="Location" />
              </div>
              <div>
                <h4>Location</h4>
                <p>{contact.location}</p>
              </div>
            </div>
          )}

          <div className={styles.socialLinks}>
            <SocialButtons
              linkedin={about.linkedin}
              github={about.github}
              codepen={about.codepen}
              whatsappNumber={about.whatsappNumber}
              whatsappMessage={about.whatsappMessage}
            />
          </div>
        </div>

        <Card className={styles.contactForm} padding="lg" hoverable={false}>
          <div
            className="visually-hidden"
            aria-live="polite"
            aria-atomic="true"
          >
            {formStatus === 'loading' && contact.formButtons.sending}
            {formStatus === 'success' && contact.formMessages.success.title}
            {formStatus === 'error' && contact.formMessages.error.title}
          </div>

          {formStatus === 'loading' && (
            <div className={styles.formOverlay} aria-hidden="true">
              <div className={styles.spinnerContainer}>
                <img src="/icons/spinner.svg" alt="" className={styles.spinner} />
              </div>
            </div>
          )}

          {formStatus === 'success' && (
            <div
              className={classNames(styles.messageOverlay, styles.successMessage)}
              role="status"
            >
              <div className={styles.iconWrapper}>
                <img src="/icons/success.svg" alt="" aria-hidden />
              </div>
              <h3>{contact.formMessages.success.title}</h3>
              <p>{contact.formMessages.success.text}</p>
            </div>
          )}

          {formStatus === 'error' && (
            <div
              className={classNames(styles.messageOverlay, styles.errorMessage)}
              role="alert"
            >
              <div className={styles.iconWrapper}>
                <img src="/icons/error.svg" alt="" aria-hidden />
              </div>
              <h3>{contact.formMessages.error.title}</h3>
              <p>{contact.formMessages.error.text}</p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            noValidate
            className={classNames(
              formStatus !== 'idle' && styles.disabledForm
            )}
          >
            <div className={classNames(styles.formGroup)}>
              <label htmlFor="name">{contact.formLabels.name}</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                aria-invalid={!!formErrors.name}
                aria-describedby={formErrors.name ? 'name-error' : undefined}
                className={classNames({
                  [styles.inputFilled]: formData.name.length > 0,
                  [styles.inputError]: formErrors.name
                })}
                disabled={formStatus !== 'idle'}
              />
              {formErrors.name && (
                <div id="name-error" className={styles.errorText} role="alert">
                  {formErrors.name}
                </div>
              )}
            </div>

            <div className={classNames(styles.formGroup)}>
              <label htmlFor="email">{contact.formLabels.email}</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                aria-invalid={!!formErrors.email}
                aria-describedby={formErrors.email ? 'email-error' : undefined}
                className={classNames({
                  [styles.inputFilled]: formData.email.length > 0,
                  [styles.inputError]: formErrors.email
                })}
                disabled={formStatus !== 'idle'}
              />
              {formErrors.email && (
                <div id="email-error" className={styles.errorText} role="alert">
                  {formErrors.email}
                </div>
              )}
            </div>

            <div className={classNames(styles.formGroup)}>
              <label htmlFor="subject">{contact.formLabels.subject}</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                aria-invalid={!!formErrors.subject}
                aria-describedby={formErrors.subject ? 'subject-error' : undefined}
                className={classNames({
                  [styles.inputFilled]: formData.subject.length > 0,
                  [styles.inputError]: formErrors.subject
                })}
                disabled={formStatus !== 'idle'}
              />
              {formErrors.subject && (
                <div id="subject-error" className={styles.errorText} role="alert">
                  {formErrors.subject}
                </div>
              )}
            </div>

            <div className={classNames(styles.formGroup)}>
              <label htmlFor="message">{contact.formLabels.message}</label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows={8}
                aria-invalid={!!formErrors.message}
                aria-describedby={formErrors.message ? 'message-error' : undefined}
                className={classNames({
                  [styles.inputFilled]: formData.message.length > 0,
                  [styles.inputError]: formErrors.message
                })}
                disabled={formStatus !== 'idle'}
              />
              {formErrors.message && (
                <div id="message-error" className={styles.errorText} role="alert">
                  {formErrors.message}
                </div>
              )}
            </div>

              <Button type="submit" disabled={formStatus !== 'idle'}>
                {formStatus === 'loading' ? contact.formButtons.sending : contact.formButtons.submit}
              </Button>
            </form>
        </Card>
      </div>
    </Section>
  );
};
