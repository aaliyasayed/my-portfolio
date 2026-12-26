'use client';

import { useNavigation } from '@/features/portfolio/context/navigation-context';
import { Button } from '@/components/button';
import { Section } from '@/components/section';
import { Tags } from '@/components/tags';
import { SocialButtons } from '@/components/social-buttons';
import { Photo } from '@/components/photo';
import { HtmlContent } from '@/components/html-content';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import type { AboutItem } from '@/lib/types';
import styles from './about.module.scss';

interface AboutProps {
  about: AboutItem;
}

export const About = ({ about }: AboutProps) => {
  const { navigateTo } = useNavigation();
  const [sectionRef, animate] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.25 });

  return (
    <Section id="about" title={about.heading} subtitle={about.subheading} titleAlign="left" background={about.background} highlighted={!!about.highlighted}>
        <div className={`${styles.container} ${animate ? styles.animate : ''}`} ref={sectionRef}>
        <div className={styles.contentSection}>
          {about.titleTags && about.titleTags.length > 0 && (
            <div className={styles.tags}>
              <Tags
                tags={about.titleTags}
                size="default"
              />
            </div>
          )}
          <HtmlContent html={about.aboutContent} className={styles.description} />
          <div className={styles.buttonGroup}>
            <Button onClick={() => navigateTo('contact')}>
              {about.contactButtonText}
            </Button>
            <Button
              href={about.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
            >
              {about.resumeButtonText}
            </Button>
          </div>
          <div className={styles.socialButtons}>
            <SocialButtons
              linkedin={about.linkedin}
              github={about.github}
              codepen={about.codepen}
              whatsappNumber={about.whatsappNumber}
              whatsappMessage={about.whatsappMessage}
            />
          </div>
        </div>
        <div className={styles.imageSection}>
          {about.imageUrl && about.imageUrl.trim() !== "" ? (
            <div className={styles.imageWrapper}>
              <Photo customImage={about.imageUrl} />
              <div className={styles.imageDecoration}></div>
            </div>
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>Profile Image</span>
            </div>
          )}

          <div className={styles.experienceBadge}>
            <span className={styles.years}>{about.yearsOfExperience ?? '—'}</span>
            <span className={styles.text}>{about.yearsLabel ?? 'Years of Experience'}</span>
          </div>
        </div>
      </div>
    </Section>
  );
};
