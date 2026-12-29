'use client';

import type { PortfolioData } from '@/lib/types';
import { DEFAULT_FLIP_WORDS } from '@/lib/portfolio-defaults';
import {
  Field,
  FieldRow,
  FieldRow3,
  RichTextField,
  SyncNotice,
  TagChipsInput,
} from '@/features/admin/components/form-fields';
import { BlockHeader, PanelHeader } from '@/features/admin/components/panel';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';
import type { EditorOnChange } from '@/features/admin/types';

export function HeroEditor({ data, onChange }: { data: PortfolioData; onChange: EditorOnChange }) {
  const hero = data.hero;
  const setHero = (patch: Partial<typeof hero>) => onChange({ ...data, hero: { ...hero, ...patch } });

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Hero"
        description="Opening headline, rotating accent words, lead copy, and primary CTAs."
      />

      <BlockHeader title="Hero Content" />
      <div className={styles.settingsBlock}>
        <SyncNotice>
          Snapshot strip stats (Years, Start Year, Teams, Core Stack) auto-sync from{' '}
          <strong>About &amp; Profile</strong>, <strong>Experience</strong>, and{' '}
          <strong>Skills &amp; Stack</strong>. Edit the popup drawer under{' '}
          <strong>Summary Modal</strong>.
        </SyncNotice>
        <FieldRow3>
          <Field
            label="Greeting pill"
            value={hero.greeting}
            placeholder="Hi, I'm Aliya"
            onChange={(greeting) => setHero({ greeting })}
          />
          <Field
            label="Role badge"
            value={hero.roleBadge ?? ''}
            placeholder="Senior Engineer"
            onChange={(roleBadge) => setHero({ roleBadge })}
          />
          <Field
            label="Full name (SEO / Schema)"
            value={hero.heading}
            onChange={(heading) => setHero({ heading })}
          />
        </FieldRow3>
        <Field
          label="Headline prefix"
          value={hero.headlinePrefix ?? ''}
          placeholder="Designing and shipping interfaces with"
          onChange={(headlinePrefix) => setHero({ headlinePrefix })}
          fullWidth
        />
        <TagChipsInput
          label="Rotating flip words (shown at end of headline)"
          items={hero.flipWords ?? DEFAULT_FLIP_WORDS}
          onChange={(flipWords) => setHero({ flipWords })}
          placeholder="e.g. clarity."
        />
        <RichTextField
          label="Lead description"
          value={hero.description ?? ''}
          onChange={(description) => setHero({ description })}
          minHeight={130}
        />
        <FieldRow>
          <Field
            label="Summary button label"
            value={hero.summaryButtonText ?? ''}
            placeholder="Summarise"
            onChange={(summaryButtonText) => setHero({ summaryButtonText })}
          />
          <Field
            label="Scroll button label"
            value={hero.scrollText}
            placeholder="Scroll Down"
            onChange={(scrollText) => setHero({ scrollText })}
          />
        </FieldRow>
      </div>
    </div>
  );
}
