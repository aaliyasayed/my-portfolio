'use client';

import type { PortfolioData } from '@/lib/types';
import {
  BackgroundFields,
  Field,
  FieldRow3,
  RichTextField,
  StringListEditor,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader } from '@/features/admin/components/panel';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function HeroEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const hero = data.hero;
  const setHero = (patch: Partial<typeof hero>) => onChange({ ...data, hero: { ...hero, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader title="Hero" description="Opening section at the top of the portfolio." />
      <BlockHeader title="Section settings" />
      <div className={styles.settingsBlock}>
        <BackgroundFields
          background={hero.background}
          onChange={(background) => setHero({ background })}
          highlighted={hero.highlighted}
          onHighlightedChange={(highlighted) => setHero({ highlighted })}
          folder="bgs"
        />
        <FieldRow3>
          <Field label="Heading" value={hero.heading} onChange={(heading) => setHero({ heading })} />
          <Field label="Greeting" value={hero.greeting} onChange={(greeting) => setHero({ greeting })} />
          <Field label="Tagline" value={hero.tagline ?? ''} onChange={(tagline) => setHero({ tagline })} />
        </FieldRow3>
        <RichTextField
          label="Description"
          value={hero.description ?? ''}
          onChange={(description) => setHero({ description })}
          minHeight={160}
        />
        <Field label="Scroll text" value={hero.scrollText} onChange={(scrollText) => setHero({ scrollText })} />
        <StringListEditor label="Stats" items={hero.stats ?? []} onChange={(stats) => setHero({ stats })} />
      </div>
    </div>
  );
}
