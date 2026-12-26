'use client';

import styles from './social-buttons.module.scss';
import { Button } from '@/components/button';
import { useTracking } from '@/hooks/use-tracking';

export interface SocialButtonsProps {
  linkedin?: string;
  github?: string;
  codepen?: string;
  whatsappNumber?: string;
  /** Pre-filled message for WhatsApp link. Pass empty string if not needed. */
  whatsappMessage?: string;
  className?: string;
  vertical?: boolean;
}

// Icon paths for different platforms
const platformIcons = {
  linkedin: '/icons/linkedin.svg',
  github: '/icons/github.svg',
  codepen: '/icons/codepen.svg'
};

// Single social icon component
const SocialIcon = ({ 
  platform, 
  href 
}: { 
  platform: 'linkedin' | 'github' | 'codepen'; 
  href: string;
}) => {
  const { trackCtaClick } = useTracking();
  
  if (!href) return null;
  
  const handleClick = () => {
    trackCtaClick(`social-${platform}`, 'link');
  };
  
  const label = platform.charAt(0).toUpperCase() + platform.slice(1);

  return (
    <a 
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.socialIcon}
      onClick={handleClick}
      aria-label={`${label} (opens in new tab)`}
    >
      <img
        src={platformIcons[platform]}
        alt=""
        aria-hidden
        width={20}
        height={20}
        decoding="async"
        className={styles.icon}
      />
    </a>
  );
};

// Main social buttons container component - fully props-driven, no context dependency
export function SocialButtons({
  linkedin,
  github,
  codepen,
  whatsappNumber,
  whatsappMessage = '',
  className,
  vertical
}: SocialButtonsProps) {
  const { trackCtaClick } = useTracking();
  const hasAnySocial = linkedin || github || codepen || whatsappNumber;
  
  if (!hasAnySocial) return null;

  const whatsappUrl = whatsappNumber 
    ? `https://wa.me/${whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(whatsappMessage)}`
    : '';
  
  const handleWhatsAppClick = () => {
    trackCtaClick('social-whatsapp', 'button');
  };
  
  return (
    <div className={`${styles.socialButtons} ${vertical ? styles.vertical : ''} ${className || ''}`}>
      {linkedin && <SocialIcon platform="linkedin" href={linkedin} />}
      {github && <SocialIcon platform="github" href={github} />}
      {codepen && <SocialIcon platform="codepen" href={codepen} />}
      {whatsappNumber && (
        <Button 
          target="_blank"
          rel="noopener noreferrer"
          href={whatsappUrl}
          variant="secondary"
          size="small"
          className={styles.whatsappButton}
          onClick={handleWhatsAppClick}
          aria-label="WhatsApp (opens in new tab)"
        >
          <img src="/icons/whatsapp.svg" alt="" aria-hidden="true" width={20} height={20} decoding="async" className={styles.icon} />
          <span>WhatsApp</span>
        </Button>
      )}
    </div>
  );
} 