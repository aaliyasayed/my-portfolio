import React from 'react';
import styles from './photo.module.scss';

interface PhotoProps {
  customImage: string;
}

export const Photo: React.FC<PhotoProps> = ({ customImage }) => {
  return (
    <div className={styles.container}>
      {customImage && (
        <img
          src={customImage}
          alt="Profile"
          loading="lazy"
          decoding="async"
          className={`${styles.image} ${styles.customImage}`}
        />
      )}
    </div>
  );
};
