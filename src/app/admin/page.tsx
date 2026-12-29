import { AdminEditor } from '@/features/admin';
import { allNavTabs, type AdminTabId } from '@/features/admin/registry';

export const dynamic = 'force-dynamic';

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab: AdminTabId =
    tab && allNavTabs.some((t) => t.id === tab) ? tab : 'overview';

  return <AdminEditor initialTab={initialTab} />;
}
