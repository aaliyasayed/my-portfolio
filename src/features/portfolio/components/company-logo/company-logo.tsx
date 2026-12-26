'use client';

import { useState } from 'react';
import styles from './company-logo.module.scss';

interface CompanyLogoProps {
  logoUrl?: string;
  company: string;
  className?: string;
}

function getInitials(company: string): string {
  const parts = company.split(/[&\s]+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return company.slice(0, 2).toUpperCase();
}

export function CompanyLogo({ logoUrl, company, className = '' }: CompanyLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (!logoUrl || hasError) {
    return (
      <div className={`${styles.logo} ${styles.initials} ${className}`} aria-hidden>
        {getInitials(company)}
      </div>
    );
  }

  return (
    <div className={`${styles.logo} ${className}`}>
      <img
        src={logoUrl}
        alt=""
        width={32}
        height={32}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
