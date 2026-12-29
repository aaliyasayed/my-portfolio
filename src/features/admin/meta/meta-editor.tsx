"use client";

import type { PortfolioData, PortfolioMetaSeo } from "@/lib/types";
import { emptyNavItem } from "@/features/admin/empty-items";
import {
  CheckboxField,
  Field,
  FieldRow,
  FieldRow3,
  MediaField,
  TagChipsInput,
  TextArea,
} from "@/features/admin/components/form-fields";
import {
  AddListItemButton,
  BlockHeader,
  PanelHeader,
  SectionDivider,
} from "@/features/admin/components/panel";
import { CollapsibleGroup } from "@/features/admin/components/collapsible-group";
import {
  SortableList,
  SortableListItem,
} from "@/features/admin/components/sortable-list";
import { useSortableListState } from "@/features/admin/hooks/use-sortable-list-state";
import styles from "@/features/admin/components/panel/admin-panel.module.scss";
import type { EditorOnChange } from "@/features/admin/types";
import { navSummary } from "@/features/admin/summaries";

export function MetaDataEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const meta = data.meta;
  const setMeta = (patch: Partial<PortfolioData["meta"]>) =>
    onChange({ ...data, meta: { ...meta, ...patch } });
  const seo = meta.seo;
  const setSeo = (patch: Partial<PortfolioMetaSeo>) =>
    setMeta({ seo: { ...seo, ...patch } });

  const navItems = meta.navigation;
  const setNavItems = (navigation: PortfolioData["meta"]["navigation"]) =>
    setMeta({ navigation });
  const navList = useSortableListState(navItems, setNavItems);

  const addNavItem = () => {
    navList.prepend();
    setNavItems([emptyNavItem(), ...navItems]);
  };

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Site & SEO"
        description="Global navbar brand, search metadata, Open Graph preview, and navigation links."
      />

      <BlockHeader title="Brand & Header" />
      <div className={styles.settingsBlock}>
        <FieldRow>
          <Field
            label="Navbar brand wordmark"
            value={meta.brandName ?? ""}
            placeholder="aliya.sayed"
            onChange={(brandName) => setMeta({ brandName })}
          />
          <Field
            label="Navbar primary CTA label"
            value={meta.ctaLabel ?? ""}
            placeholder="Let's Talk ↗"
            onChange={(ctaLabel) => setMeta({ ctaLabel })}
          />
        </FieldRow>
      </div>

      <SectionDivider />
      <BlockHeader title="SEO & Social Metadata" />
      <div className={styles.settingsBlock}>
        <div
          style={{
            gridColumn: "1 / -1",
            padding: "1rem 1.1rem",
            borderRadius: "10px",
            background: "var(--color-bg-card)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            style={{
              fontSize: "0.72rem",
              fontFamily: "var(--font-mono)",
              color: "var(--color-text-muted)",
              marginBottom: "0.35rem",
            }}
          >
            SEARCH ENGINE PREVIEW ·{" "}
            {seo.canonicalUrl || "https://aaliyasayed.com"}
          </div>
          <div
            style={{
              fontSize: "1.05rem",
              fontWeight: 600,
              color: "var(--color-accent-pink)",
              marginBottom: "0.2rem",
            }}
          >
            {seo.title || "Portfolio Title"}
          </div>
          <div
            style={{
              fontSize: "0.84rem",
              color: "var(--color-text-secondary)",
              lineHeight: 1.45,
            }}
          >
            {seo.description ||
              "Add a meta description to control how your site appears in search results."}
          </div>
        </div>

        <Field
          label="SEO Title"
          value={seo.title}
          onChange={(title) => setSeo({ title })}
          showCount={60}
          fullWidth
          hint="Recommended: 50–60 characters."
        />
        <TextArea
          label="Meta description"
          value={seo.description}
          onChange={(description) => setSeo({ description })}
          rows={3}
          showCount={160}
          hint="Recommended: 120-160 characters. Also used for Open Graph & Twitter."
        />
        <FieldRow>
          <Field
            label="Canonical URL"
            value={seo.canonicalUrl ?? ""}
            placeholder="https://aaliyasayed.com"
            onChange={(canonicalUrl) => setSeo({ canonicalUrl })}
          />
          <Field
            label="Site name"
            value={seo.siteName ?? ""}
            placeholder="aliya.sayed"
            onChange={(siteName) => setSeo({ siteName })}
          />
        </FieldRow>
        <MediaField
          label="Open Graph preview image"
          value={seo.ogImage ?? ""}
          onChange={(ogImage) => setSeo({ ogImage })}
          folder="photos"
        />
        <FieldRow3>
          <Field
            label="Author"
            value={seo.author ?? ""}
            onChange={(author) => setSeo({ author })}
          />
          <Field
            label="Robots"
            value={seo.robots ?? ""}
            placeholder="index, follow"
            onChange={(robots) => setSeo({ robots })}
          />
          <Field
            label="Locale"
            value={seo.locale ?? ""}
            placeholder="en_US"
            onChange={(locale) => setSeo({ locale })}
          />
        </FieldRow3>
        <TagChipsInput
          label="SEO Keywords"
          items={seo.keywords}
          onChange={(keywords) => setSeo({ keywords })}
          placeholder="Add keyword and press Enter…"
        />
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
