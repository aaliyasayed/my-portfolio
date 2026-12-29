import { CaseStudyDetailEditor } from '@/features/admin/case-studies';

export const dynamic = 'force-dynamic';

export default async function EditCaseStudyAdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CaseStudyDetailEditor mode="edit" slug={slug} />;
}
