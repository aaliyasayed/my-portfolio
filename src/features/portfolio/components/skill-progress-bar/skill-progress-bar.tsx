'use client';

import { useEffect, useRef, useState, useCallback, memo } from 'react';
import { HtmlContent } from '@/components/html-content';
import { hasRichHtml } from '@/lib/html';
import { useIntersectionObserver } from '@/hooks/use-intersection-observer';
import styles from './skill-progress-bar.module.scss';

interface SkillProgressBarProps {
  title: string;
  percentage: number;
  subtitle?: string;
  description?: string;
  delay?: number;
}

const COUNT_DURATION_MS = 500;
const COUNT_STEPS = 10;

export const SkillProgressBar = memo(function SkillProgressBar({ 
  title, 
  percentage, 
  subtitle, 
  description, 
  delay = 0 
}: SkillProgressBarProps) {
  const [animate, setAnimate] = useState(false);
  const [displayPercentage, setDisplayPercentage] = useState(0);
  const [progressBarRef, isVisible] = useIntersectionObserver<HTMLDivElement>({ threshold: 0.3 });
  const countInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountAnimation = useCallback(() => {
    if (countInterval.current) clearInterval(countInterval.current);
    setDisplayPercentage(0);
    const increment = Math.ceil(percentage / COUNT_STEPS);
    const intervalTime = COUNT_DURATION_MS / COUNT_STEPS;
    countInterval.current = setInterval(() => {
      setDisplayPercentage((prev) => {
        const next = prev + increment;
        if (next >= percentage) {
          countInterval.current && clearInterval(countInterval.current);
          return percentage;
        }
        return next;
      });
    }, intervalTime);
  }, [percentage]);

  useEffect(() => {
    if (!isVisible) return;
    const t = setTimeout(() => {
      setAnimate(true);
      startCountAnimation();
    }, delay);
    return () => clearTimeout(t);
  }, [isVisible, delay, startCountAnimation]);

  useEffect(() => () => {
    if (countInterval.current) {
      clearInterval(countInterval.current);
      countInterval.current = null;
    }
  }, []);

  return (
    <div 
      className={`${styles.skillProgressBar} ${animate ? styles.animate : ''}`}
      ref={progressBarRef}
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className={styles.header}>
        <h3>{title}</h3>
        <span className={styles.percentage}>{displayPercentage}%</span>
      </div>
      <div className={styles.progressContainer}>
        <div 
          className={`${styles.progressBar} ${animate ? styles.animate : ''}`} 
          style={{ width: animate ? `${percentage}%` : '0%' }}
        ></div>
      </div>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
      {hasRichHtml(description) && (
        <HtmlContent html={description ?? ''} className={styles.description} />
      )}
    </div>
  );
}); 