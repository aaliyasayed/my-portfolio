import { CaseStudyDetailEditor } from '@/features/admin/case-studies';

export const dynamic = 'force-dynamic';

export default function NewCaseStudyAdminPage() {
  return <CaseStudyDetailEditor mode="create" />;
}
