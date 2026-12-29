'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Modal } from '@/components/modal';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml, stripHtmlToText } from '@/lib/html';
import { useTracking } from '@/hooks/use-tracking';
import type { ExperienceData, JobItem } from '@/lib/types';
import styles from './experience.module.scss';

interface ExperienceProps {
  experience: ExperienceData;
  sectionNumber?: string;
}

function summarizeDescription(html: string): string {
  const plain = stripHtmlToText(html);
  if (!plain || /^jd goes here/i.test(plain)) return '';
  return plain.length > 190 ? `${plain.slice(0, 190).trim()}…` : plain;
}

export const Experience = ({ experience, sectionNumber }: ExperienceProps) => {
  const { trackCtaClick } = useTracking();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  const jobs = experience.jobs ?? [];
  const selectedJob: JobItem | null =
    selectedIndex !== null ? jobs[selectedIndex] ?? null : null;
  const selectedIsCurrent = selectedJob ? /present/i.test(selectedJob.dateRange) : false;

  const openModal = (index: number) => {
    modalTriggerRef.current = document.activeElement as HTMLElement;
    trackCtaClick(`experience-modal-open-${index}`, 'button');
    setSelectedIndex(index);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(index);
    }
  };

  // Optional Left/Right arrow navigation between roles while modal is open
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' && selectedIndex > 0) {
        setSelectedIndex(selectedIndex - 1);
      } else if (e.key === 'ArrowRight' && selectedIndex < jobs.length - 1) {
        setSelectedIndex(selectedIndex + 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedIndex, jobs.length]);

  const canPrev = selectedIndex !== null && selectedIndex > 0;
  const canNext = selectedIndex !== null && selectedIndex < jobs.length - 1;

  return (
    <section id="experience" aria-label="Work experience" className={styles.section}>
      <div className={styles.wrap}>
        <p className={styles.kicker}>
          {sectionNumber || '05'} / {experience.heading || 'Work Experience'}
        </p>
        <h2 className={styles.heading}>
          <span className={styles.primary}>
            {experience.displayHeadingPrimary || 'Career Journey'}
          </span>
          <br />
          <span className={styles.muted}>
            {experience.displayHeadingMuted || '2018 —'}{' '}
          </span>
          <span className={styles.presentAccent}>
            {experience.displayHeadingAccent || 'Present.'}
          </span>
        </h2>

        <div className={styles.list}>
          {jobs.map((exp, index) => {
            const summary = exp.description ? summarizeDescription(exp.description) : '';
            const isCurrent = /present/i.test(exp.dateRange);

            return (
              <article
                key={`${exp.company}-${index}`}
                className={styles.row}
                role="button"
                tabIndex={0}
                aria-label={`View full experience at ${exp.company}`}
                onClick={() => openModal(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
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
        variant="light"
        isOpen={selectedJob !== null}
        onClose={() => setSelectedIndex(null)}
        returnFocusRef={modalTriggerRef}
        headerContent={
          selectedJob ? (
            <div className={styles.modalHeaderStack}>
              <div className={styles.modalMetaRow}>
                <span
                  className={`${styles.modalDate} ${selectedIsCurrent ? styles.modalDateCurrent : ''}`}
                >
                  {selectedJob.dateRange}
                </span>
                {selectedJob.location && (
                  <>
                    <span className={styles.modalMetaDot} aria-hidden="true">
                      ·
                    </span>
                    <span className={styles.modalLocation}>{selectedJob.location}</span>
                  </>
                )}
                {selectedJob.employmentType && (
                  <span className={styles.modalTypeBadge}>{selectedJob.employmentType}</span>
                )}
              </div>
              <h2 id="modal-title" className={styles.modalRole}>
                {selectedJob.title}
              </h2>
              <p className={styles.modalCompany}>
                <span className={styles.modalCompanyDot} aria-hidden="true" />
                {selectedJob.company}
              </p>
            </div>
          ) : undefined
        }
        contentClassName={styles.modalContent}
        footer={
          selectedIndex !== null && jobs.length > 1 ? (
            <div className={styles.modalNavFooter}>
              <button
                type="button"
                className={styles.modalNavBtn}
                disabled={!canPrev}
                onClick={() => canPrev && setSelectedIndex(selectedIndex - 1)}
              >
                ← Prev
              </button>
              <div className={styles.modalCounterWrap}>
                <span className={styles.modalCounter}>
                  {String(selectedIndex + 1).padStart(2, '0')} /{' '}
                  {String(jobs.length).padStart(2, '0')}
                </span>
                <span className={styles.modalProgressTrack} aria-hidden="true">
                  <span
                    className={styles.modalProgressFill}
                    style={{
                      transform: `scaleX(${(selectedIndex + 1) / jobs.length})`,
                    }}
                  />
                </span>
              </div>
              <button
                type="button"
                className={styles.modalNavBtn}
                disabled={!canNext}
                onClick={() => canNext && setSelectedIndex(selectedIndex + 1)}
              >
                Next →
              </button>
            </div>
          ) : undefined
        }
      >
        {selectedJob && (
          <>
            {hasRichHtml(selectedJob.description) && (
              <div className={styles.modalSection}>
                <h3 className={styles.modalSectionTitle}>Key responsibilities</h3>
                <HtmlContent html={selectedJob.description} className={styles.jobDescription} />
              </div>
            )}
            {selectedJob.skills?.length > 0 && (
              <div className={styles.modalSection}>
                <h3 className={styles.modalSectionTitle}>Technologies</h3>
                <div className={styles.modalSkills}>
                  {selectedJob.skills.map((skill) => (
                    <span key={skill} className={styles.modalSkillTag}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </Modal>
    </section>
  );
};
