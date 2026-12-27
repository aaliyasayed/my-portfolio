'use client';

import type { PortfolioData, PortfolioMetaSeo } from '@/lib/types';
import { emptyNavItem } from '@/features/admin/empty-items';
import {
  CheckboxField,
  Field,
  FieldRow,
  FieldRow3,
  StringListEditor,
  TextArea,
} from '@/features/admin/components/form-fields';
import {
  AddListItemButton,
  BlockHeader,
  PanelHeader,
  SectionDivider,
} from '@/features/admin/components/panel';
import { CollapsibleGroup } from '@/features/admin/components/collapsible-group';
import { SortableList, SortableListItem } from '@/features/admin/components/sortable-list';
import { useSortableListState } from '@/features/admin/hooks/use-sortable-list-state';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';
import { navSummary } from '@/features/admin/summaries';
export function MetaDataEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const meta = data.meta;
  const setMeta = (patch: Partial<PortfolioData['meta']>) =>
    onChange({ ...data, meta: { ...meta, ...patch } });
  const seo = meta.seo;
  const setSeo = (patch: Partial<PortfolioMetaSeo>) =>
    setMeta({ seo: { ...seo, ...patch } });

  const navItems = meta.navigation;
  const setNavItems = (navigation: PortfolioData['meta']['navigation']) =>
    setMeta({ navigation });
  const navList = useSortableListState(navItems, setNavItems);

  const addNavItem = () => {
    navList.prepend();
    setNavItems([emptyNavItem(), ...navItems]);
  };

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Meta data"
        description="SEO settings and navbar links."
      />

      <BlockHeader title="SEO" />
      <div className={styles.settingsBlock}>
        <Field label="Title" value={seo.title} onChange={(title) => setSeo({ title })} fullWidth />
        <TextArea label="Meta description" value={seo.description} onChange={(description) => setSeo({ description })} />
        <FieldRow>
          <Field label="Canonical URL" value={seo.canonicalUrl ?? ''} onChange={(canonicalUrl) => setSeo({ canonicalUrl })} />
          <Field label="Meta image" value={seo.ogImage ?? ''} onChange={(ogImage) => setSeo({ ogImage })} />
        </FieldRow>
        <FieldRow>
          <Field label="Author" value={seo.author ?? ''} onChange={(author) => setSeo({ author })} />
          <Field label="Site name" value={seo.siteName ?? ''} onChange={(siteName) => setSeo({ siteName })} />
        </FieldRow>
        <FieldRow3>
          <Field label="Robots" value={seo.robots ?? ''} onChange={(robots) => setSeo({ robots })} />
          <Field label="Locale" value={seo.locale ?? ''} onChange={(locale) => setSeo({ locale })} />
          <Field label="OG type" value={seo.ogType ?? ''} onChange={(ogType) => setSeo({ ogType })} />
        </FieldRow3>
        <StringListEditor label="Keywords" items={seo.keywords} onChange={(keywords) => setSeo({ keywords })} />
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Navigation" count={navItems.length} />
        <AddListItemButton label="Add nav item" onClick={addNavItem} />
      </div>
      <SortableList
        ids={navList.keys}
        onReorder={navList.handleReorder}
        className={styles.itemList}
      >
        {navItems.map((item, index) => (
          <SortableListItem
            key={navList.keys[index]}
            id={navList.keys[index]}
            dragLabel={`Reorder ${item.label || `nav item ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={item.label || `Nav item ${index + 1}`}
                summary={navSummary(item)}
                defaultOpen={index === 0}
                onRemove={() => {
                  navList.removeAt(index);
                  setNavItems(navItems.filter((_, i) => i !== index));
                }}
                removeLabel="Remove menu item"
              >
            <FieldRow3>
              <Field
                label="ID"
                value={item.id}
                onChange={(id) => {
                  const next = [...navItems];
                  next[index] = { ...item, id };
                  setNavItems(next);
                }}
              />
              <Field
                label="Label"
                value={item.label}
                onChange={(label) => {
                  const next = [...navItems];
                  next[index] = { ...item, label };
                  setNavItems(next);
                }}
              />
              <Field
                label="Href"
                value={item.href}
                onChange={(href) => {
                  const next = [...navItems];
                  next[index] = { ...item, href };
                  setNavItems(next);
                }}
              />
            </FieldRow3>
            <FieldRow>
              <CheckboxField
                label="Show in navbar"
                checked={item.visible !== false}
                onChange={(visible) => {
                  const next = [...navItems];
                  next[index] = { ...item, visible };
                  setNavItems(next);
                }}
              />
              <CheckboxField
                label="Show section on home page"
                checked={item.showSection !== false}
                onChange={(showSection) => {
                  const next = [...navItems];
                  next[index] = { ...item, showSection };
                  setNavItems(next);
                }}
              />
            </FieldRow>
              </CollapsibleGroup>
            )}
          </SortableListItem>
        ))}
      </SortableList>
    </div>
  );
}
