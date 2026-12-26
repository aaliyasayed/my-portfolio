'use client';

import React, { useRef, useState } from 'react';
import { Section } from '@/components/section';
import { Modal } from '@/components/modal';
import { Card } from '@/components/card';
import { Tags } from '@/components/tags';
import { DateDisplay } from '@/features/portfolio/components/date-display';
import { Location } from '@/features/portfolio/components/location';
import { CompanyLogo } from '@/features/portfolio/components/company-logo';
import { useTracking } from '@/hooks/use-tracking';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml } from '@/lib/html';
import { getYearsOfService } from '@/features/portfolio/sections/experience/date-range';
import type { ExperienceData, JobItem } from '@/lib/types';
import styles from './experience.module.scss';

interface ExperienceProps {
  experience: ExperienceData;
}

export const Experience = ({ experience }: ExperienceProps) => {
  const { trackCtaClick } = useTracking();
  const [selectedJob, setSelectedJob] = useState<JobItem | null>(null);
  const [gridRef, animate] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.4 });
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  const openModal = (job: JobItem, index: number) => {
    modalTriggerRef.current = document.activeElement as HTMLElement;
    trackCtaClick(`experience-modal-open-${index}`, 'button');
    setSelectedJob(job);
  };

  const handleCardKeyDown = (
    e: React.KeyboardEvent<HTMLElement>,
    job: JobItem,
    index: number
  ) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openModal(job, index);
    }
  };

  const closeModal = () => {
    setSelectedJob(null);
  };

  return (
    <Section
      id="experience"
      title={experience.heading}
      subtitle={experience.subheading}
      titleAlign="left"
      background={experience.background}
      highlighted={!!experience.highlighted}
    >
      <div
        ref={gridRef}
        className={`${styles.cardGrid} ${animate ? styles.animate : ''}`}
      >
        {experience.jobs.map((exp, index) => {
          const years = getYearsOfService(exp.dateRange);
          return (
          <Card
            key={index}
            className={styles.card}
            onClick={() => openModal(exp, index)}
            onKeyDown={(e: React.KeyboardEvent<HTMLElement>) =>
              handleCardKeyDown(e, exp, index)
            }
            role="button"
            tabIndex={0}
            aria-label={`View full experience at ${exp.company}`}
          >
            <div className={styles.cardContent}>
              {years && (
                <span className={styles.yearsBadge}>
                  {years}
                </span>
              )}
              <div className={styles.cardHeader}>
                <CompanyLogo logoUrl={exp.logoUrl} company={exp.company} />
                <div className={styles.cardHeaderText}>
                  <h3>{exp.company}</h3>
                  <h4>
                    {exp.title}
                    {exp.employmentType && (
                      <span className={styles.titleSuffix}> ({exp.employmentType})</span>
                    )}
                  </h4>
                </div>
              </div>
              <div className={styles.cardMeta}>
                <DateDisplay date={exp.dateRange} />
                {exp.location && <Location location={exp.location} />}
              </div>
              {exp?.skills?.length > 0 && (
                <Tags tags={exp.skills} className={styles.cardTags} />
              )}
            </div>
          </Card>
          );
        })}
      </div>

      <Modal
        isOpen={!!selectedJob}
        onClose={closeModal}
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
              {selectedJob.location && (
                <Location location={selectedJob.location} />
              )}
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
                <HtmlContent
                  html={selectedJob.description}
                  className={styles.jobDescription}
                />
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
    </Section>
  );
};
