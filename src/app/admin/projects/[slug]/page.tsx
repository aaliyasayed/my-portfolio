import { ProjectDetailEditor } from '@/features/admin/projects';

export const dynamic = 'force-dynamic';

export default async function EditProjectAdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ProjectDetailEditor mode="edit" slug={slug} />;
}
