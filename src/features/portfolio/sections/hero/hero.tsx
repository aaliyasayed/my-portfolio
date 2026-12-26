'use client';

import { useNavigation } from '@/features/portfolio/context/navigation-context';
import { Section } from '@/components/section';
import { SECTION_IDS } from '@/constants';
import { SocialButtons } from '@/components/social-buttons';
import { Button } from '@/components/button';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml } from '@/lib/html';
import { useTracking } from '@/hooks/use-tracking';
import type { AboutItem, HeroData } from '@/lib/types';

import styles from './hero.module.scss';

interface HeroProps {
  hero: HeroData;
  about: AboutItem;
}

export const Hero = ({ hero, about }: HeroProps) => {
  const { navigateTo } = useNavigation();
  const { trackCtaClick } = useTracking();

  const handleScrollDown = () => {
    trackCtaClick('hero-scroll-down', 'button');
    navigateTo('about');
  };

  const tagline = hero.tagline || '';
  const stats = hero.stats || [];

  const renderTagline = () => {
    const parts = tagline.split(/(\{[^}]+\})/g);
    return parts.map((part, i) =>
      part.startsWith('{') && part.endsWith('}') ? (
        <span key={i} className={styles.taglineHighlight}>{part.slice(1, -1)}</span>
      ) : (
        part
      )
    );
  };

  return (
    <Section id={SECTION_IDS.HOME} background={hero.background} priorityBackground highlighted={!!hero.highlighted} className={styles.hero}>
      <div className={styles.heroLayout}>
        <div className={styles.heroMain}>
          <div className={styles.heroContent}>
            <p className={styles.greeting}>{hero.greeting}</p>
            <h1 className={styles.name}>
              {hero.heading}
            </h1>
            <p className={styles.role}>{renderTagline()}</p>
            <div className={styles.divider} />
            {hasRichHtml(hero.description) && (
              <HtmlContent html={hero.description ?? ''} className={styles.description} />
            )}
            {stats.length > 0 && (
              <div className={styles.stats}>
                {stats.map((stat, i) => (
                  <span key={i} className={styles.statItem}>{stat}</span>
                ))}
              </div>
            )}
            <Button
              variant="primary"
              size="large"
              className={styles.scrollDown}
              onClick={handleScrollDown}
              aria-label="Scroll down"
            >
              <span className={styles.scrollDownText}>
                {hero.scrollText}
              </span>
              <span className={styles.scrollDownChevron} aria-hidden>↓</span>
            </Button>
          </div>
        </div>
        <div className={styles.followMe}>
          <span className={styles.followLabel}>Follow me</span>
          <div className={styles.followLine} />
          <div className={styles.followIcons}>
            <SocialButtons
              linkedin={about?.linkedin}
              github={about?.github}
              codepen={about?.codepen}
              whatsappNumber={about?.whatsappNumber}
              whatsappMessage={about?.whatsappMessage}
              vertical
            />
          </div>
        </div>
      </div>
    </Section>
  );
};
