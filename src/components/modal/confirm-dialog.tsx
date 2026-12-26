'use client';

import { Button } from '@/components/button';
import { Modal } from './modal';
import styles from './confirm-dialog.module.scss';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  message: string;
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  message,
  title = 'Remove item?',
  confirmLabel = 'Remove',
  cancelLabel = 'Cancel',
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      modalClassName={styles.confirmModal}
      contentClassName={styles.confirmContent}
    >
      <p className={styles.message}>{message}</p>
      <div className={styles.actions}>
        <Button type="button" variant="secondary" size="compact" onClick={onClose}>
          {cancelLabel}
        </Button>
        <Button type="button" variant="primary" size="compact" onClick={handleConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
