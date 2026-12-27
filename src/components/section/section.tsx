import { ReactNode } from 'react';
import classNames from 'classnames';
import styles from './section.module.scss';
import type { Background as BackgroundType } from '@/lib/types';

interface SectionProps {
  className?: string;
  id?: string;
  highlighted?: boolean;
  title?: string;
  subtitle?: string;
  titleAlign?: 'left' | 'center' | 'right';
  background?: BackgroundType;
  priorityBackground?: boolean;
  children: ReactNode;
}

export const Section = ({
  className,
  id,
  highlighted = false,
  title,
  subtitle,
  titleAlign = 'center',
  children,
}: SectionProps) => {
  return (
    <section
      id={id}
      className={classNames(
        styles.section,
        { [styles.sectionHighlighted]: highlighted },
        className,
      )}
    >
      {highlighted && <div className={styles.highlightLayer} aria-hidden />}
      <div className={styles.sectionInner}>
        {(title || subtitle) && (
          <div
            className={classNames(
              styles.sectionTitle,
              styles[`sectionTitle${titleAlign.charAt(0).toUpperCase() + titleAlign.slice(1)}`],
            )}
          >
            <div className={styles.sectionTitleContainer}>
              {title && (
                <h2
                  className={classNames(styles.sectionHeading, {
                    [styles.sectionHeadingHighlighted]: highlighted,
                  })}
                >
                  {title}
                </h2>
              )}
              {subtitle && <h3 className={styles.sectionSubheading}>{subtitle}</h3>}
            </div>
            <div className={styles.sectionDivider} />
          </div>
        )}
        <div className={styles.sectionContent}>{children}</div>
      </div>
    </section>
  );
};
