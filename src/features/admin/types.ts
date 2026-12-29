import type { PortfolioData } from '@/lib/types';
import type { PortfolioSectionKey } from '@/lib/validations';

export type EditorOnChange = (data: PortfolioData) => void;

export type EditorCommitSection = (
  section: PortfolioSectionKey,
  nextData: PortfolioData,
  toastMessage?: string,
) => Promise<boolean>;

export interface EditorProps {
  data: PortfolioData;
  onChange: EditorOnChange;
  onCommitSection?: EditorCommitSection;
}
