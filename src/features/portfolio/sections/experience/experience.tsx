'use client';

import React, { useRef, useState } from 'react';
import { Modal } from '@/components/modal';
import { Tags } from '@/components/tags';
import { DateDisplay } from '@/features/portfolio/components/date-display';
import { Location } from '@/features/portfolio/components/location';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml } from '@/lib/html';
import { useTracking } from '@/hooks/use-tracking';
import type { ExperienceData, JobItem } from '@/lib/types';
import styles from './experience.module.scss';

interface ExperienceProps {
  experience: ExperienceData;
  sectionNumber?: string;
}

function summarizeDescription(html: string): string {
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain || /^jd goes here/i.test(plain)) return '';
  return plain.length > 190 ? `${plain.slice(0, 190).trim()}…` : plain;
}

export const Experience = ({ experience, sectionNumber }: ExperienceProps) => {
  const { trackCtaClick } = useTracking();
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  const openModal = (job: JobItem, index: number) => {
    modalTriggerRef.current = document.activeElement as HTMLElement;
    trackCtaClick(`experience-modal-open-${index}`, 'button');
    setSelectedJob(job);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>, job: JobItem, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(job, index);
    }
  };

  return (
    <section id="experience" aria-label="Work experience" className={styles.section}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>{sectionNumber || '05'} / {experience.heading || 'Work Experience'}</p>
        <h2 className={styles.heading}>
          <span className={styles.primary}>Career Journey</span>
          <br />
          <span className={styles.muted}>2018 — </span>
          <span className={styles.presentAccent}>Present.</span>
        </h2>

        <div className={styles.list}>
          {experience.jobs.map((exp, index) => {
            const summary = exp.description ? summarizeDescription(exp.description) : '';
            const isCurrent = /present/i.test(exp.dateRange);

            return (
              <article
                key={`${exp.company}-${index}`}
                className={styles.row}
                role="button"
                tabIndex={0}
                aria-label={`View full experience at ${exp.company}`}
                onClick={() => openModal(exp, index)}
                onKeyDown={(e) => handleKeyDown(e, exp, index)}
              >
                <div className={styles.dateCol}>
                  <p className={`${styles.dateRange} ${isCurrent ? styles.current : ''}`}>
                    {exp.dateRange}
                  </p>
                  {exp.location && <p className={styles.location}>{exp.location}</p>}
                </div>

                <div className={styles.bodyCol}>
                  <div className={styles.titleRow}>
                    <h3 className={styles.role}>{exp.title}</h3>
                    <span className={styles.company}>· {exp.company}</span>
                  </div>
                  {summary && <p className={styles.summary}>{summary}</p>}
                  {exp.skills?.length > 0 && (
                    <div className={styles.skills}>
                      {exp.skills.slice(0, 5).map((skill) => (
                        <span key={skill} className={styles.skillTag}>
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className={styles.arrowCol} aria-hidden="true">
                  ↗
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <Modal
        isOpen={!!selectedJob}
        onClose={() => setSelectedJob(null)}
        returnFocusRef={modalTriggerRef}
        title={selectedJob?.company}
        headerContent={
          selectedJob ? (
            <h3 className={styles.modalTitle}>
              {selectedJob.title}
              {selectedJob.employmentType && (
                <span className={styles.titleSuffix}> ({selectedJob.employmentType})</span>
              )}
            </h3>
          ) : undefined
        }
        headerAside={
          selectedJob ? (
            <div className={styles.modalMeta}>
              <DateDisplay date={selectedJob.dateRange} />
              {selectedJob.location && <Location location={selectedJob.location} />}
            </div>
          ) : undefined
        }
        contentClassName={styles.modalContent}
      >
        {selectedJob && (
          <>
            {hasRichHtml(selectedJob.description) && (
              <div className={styles.modalSection}>
                <h4 className={styles.modalSectionTitle}>Key responsibilities</h4>
                <HtmlContent html={selectedJob.description} className={styles.jobDescription} />
              </div>
            )}
            {selectedJob.skills?.length > 0 && (
              <div className={styles.modalSection}>
                <h4 className={styles.modalSectionTitle}>Technologies</h4>
                <Tags tags={selectedJob.skills} className={styles.modalTags} />
              </div>
            )}
          </>
        )}
      </Modal>
    </section>
  );
};
