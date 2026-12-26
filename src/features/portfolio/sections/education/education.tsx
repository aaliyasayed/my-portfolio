"use client";

import { Section } from "@/components/section";
import { Card } from "@/components/card";
import { HtmlContent } from "@/components/html-content";
import { hasRichHtml } from "@/lib/html";
import { useIntersectionObserver } from "@/hooks/use-intersection-observer";
import type { EducationData } from "@/lib/types";
import styles from "./education.module.scss";

interface EducationProps {
  education: EducationData;
}

export const Education = ({ education }: EducationProps) => {
  const [sectionRef, animate] = useIntersectionObserver<HTMLDivElement>({
    threshold: 0.15,
  });

  const academics = education?.academics ?? [];

  return (
    <Section
      id="education"
      title={education.heading}
      subtitle={education.subheading}
      titleAlign="left"
      highlighted={!!education.highlighted}
      background={education.background}
    >
      <div
        className={`${styles.layout} ${animate ? styles.animate : ""}`}
        ref={sectionRef}
      >
        {academics.map((academic, index) => (
          <Card
            key={index}
            as="article"
            className={`${styles.degreeCard} ${index === 0 ? styles.highest : ""}`}
            hoverable={false}
          >
            <div className={styles.degreeHeader}>
              <div className={styles.degreeTitleRow}>
                <h4>{academic.degree}</h4>
                <span className={styles.duration}>
                  {academic.dateRange}
                </span>
              </div>
              <div className={styles.degreeMeta}>
                <span className={styles.institution}>
                  {academic.school}
                </span>
                {index === 0 && (
                  <span className={styles.highestBadge}>Highest</span>
                )}
              </div>
            </div>
            {hasRichHtml(academic.highlights) && (
              <div className={styles.highlightsBlock}>
                <HtmlContent
                  html={academic.highlights!}
                  className={styles.highlightsContent}
                />
              </div>
            )}
            {academic.coursework && academic.coursework.length > 0 && (
              <div className={styles.coursework}>
                <span className={styles.courseworkPrefix}>Relevant:</span>
                <div className={styles.courseworkTags}>
                  {academic.coursework.map((course, i) => (
                    <span key={i} className={styles.courseworkTag}>
                      {course}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </Card>
        ))}
      </div>
    </Section>
  );
};
