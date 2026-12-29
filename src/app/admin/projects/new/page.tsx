import { ProjectDetailEditor } from '@/features/admin/projects';

export const dynamic = 'force-dynamic';

export default function NewProjectAdminPage() {
  return <ProjectDetailEditor mode="create" />;
}
