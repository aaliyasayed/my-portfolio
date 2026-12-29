'use client';

import { useRef, useState } from 'react';
import type { PortfolioData } from '@/lib/types';
import { validatePortfolioDetailed } from '@/lib/validations';
import { PanelHeader } from '@/features/admin/components/panel';
import { Button } from '@/components/button';
import panelStyles from '@/features/admin/components/panel/admin-panel.module.scss';
import styles from './admin-overview.module.scss';

interface AdminOverviewProps {
  data: PortfolioData;
  updatedAt: number | null;
  dirtyCount: number;
  onNavigate: (tabId: string) => void;
  onImport: (next: PortfolioData) => void;
}

export function AdminOverview({
  data,
  updatedAt,
  dirtyCount,
  onNavigate,
  onImport,
}: AdminOverviewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);

  const projects = data.projects.items ?? [];
  const featuredProjects = projects.filter((p) => p.featured).length;
  const caseStudies = data.caseStudies?.items ?? [];
  const featuredStudies = caseStudies.filter((c) => c.featured).length;
  const orbitSkills = data.skills.orbitSkills?.length ?? 0;
  const skillDomains = data.skills.items.length;
  const jobs = data.experience.jobs.length;
  const metrics = data.impactMetrics?.items.length ?? 0;

  const seoChecks = [
    { label: 'Title (≤60 chars)', ok: Boolean(data.meta.seo.title.trim()) && data.meta.seo.title.length <= 60 },
    { label: 'Description (50–160)', ok: data.meta.seo.description.length >= 50 && data.meta.seo.description.length <= 160 },
    { label: 'Keywords set', ok: data.meta.seo.keywords.length > 0 },
    { label: 'Canonical URL', ok: Boolean(data.meta.seo.canonicalUrl?.trim()) },
    { label: 'OG Preview Image', ok: Boolean(data.meta.seo.ogImage?.trim()) },
    { label: 'Author & Site Name', ok: Boolean(data.meta.seo.author?.trim() && data.meta.seo.siteName?.trim()) },
  ];
  const seoScore = seoChecks.filter((c) => c.ok).length;

  const formattedUpdated = updatedAt
    ? new Date(updatedAt * 1000).toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just loaded';

  const singleSources = [
    {
      name: 'About & Profile',
      tabId: 'about',
      fields: 'Years, start year, portrait, badge, social links',
      targets: ['Hero Snapshot', 'Summary Modal', 'About Manifesto', 'Impact Metrics', 'Contact Footer'],
    },
    {
      name: 'Skills & Stack',
      tabId: 'skills',
      fields: `${orbitSkills} orbit tools · ${skillDomains} domains`,
      targets: ['Hero Core Stack', 'Summary Modal Tags', 'Chaos → Orbit Stage', 'Light Dock & Pillars'],
    },
    {
      name: 'Experience',
      tabId: 'experience',
      fields: `${jobs} work history entries`,
      targets: ['Hero Teams Strip', 'Summary Modal Timeline', 'Impact Metrics', 'Experience Drawer'],
    },
    {
      name: 'Contact & Footer',
      tabId: 'contact',
      fields: 'Location, email, form copy, closing CTA',
      targets: ['Summary Modal Location', 'Contact Section', 'Telemetry Footer'],
    },
    {
      name: 'Projects & Case Studies',
      tabId: 'projects',
      fields: `${projects.length} projects · ${caseStudies.length} studies`,
      targets: ['Homepage Featured Rails', '/projects & /case-studies', '[slug] Detail Pages', 'sitemap.xml'],
    },
  ];

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aliya-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setImportError(null);
    setImportSuccess(null);
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const check = validatePortfolioDetailed(parsed);
      if (!check.ok) {
        setImportError(check.errors.join(' '));
        return;
      }
      onImport(check.data);
      setImportSuccess('Backup loaded into editor. Review and click Save Changes to publish to D1.');
    } catch {
      setImportError('Could not parse JSON backup file.');
    }
  };

  return (
    <div className={panelStyles.panel}>
      <PanelHeader
        title="Overview"
        description="Single-source CMS health, live content counts, and quick actions. Every frontend section reads from one D1 API response."
      />

      <div className={styles.statsGrid}>
        <button type="button" className={styles.statCard} onClick={() => onNavigate('projects')}>
          <span className={styles.statLabel}>Projects</span>
          <span className={styles.statValue}>{projects.length}</span>
          <span className={styles.statMeta}>
            {featuredProjects} featured · {data.projects.visible ? 'Live' : 'Hidden'}
          </span>
        </button>

        <button type="button" className={styles.statCard} onClick={() => onNavigate('caseStudies')}>
          <span className={styles.statLabel}>Case Studies</span>
          <span className={styles.statValue}>{caseStudies.length}</span>
          <span className={styles.statMeta}>
            {featuredStudies} featured · {data.caseStudies?.visible ? 'Live' : 'Hidden'}
          </span>
        </button>

        <button type="button" className={styles.statCard} onClick={() => onNavigate('skills')}>
          <span className={styles.statLabel}>Orbit Skills</span>
          <span className={styles.statValue}>{orbitSkills}</span>
          <span className={styles.statMeta}>{skillDomains} domains · synced to Hero</span>
        </button>

        <button type="button" className={styles.statCard} onClick={() => onNavigate('experience')}>
          <span className={styles.statLabel}>Experience</span>
          <span className={styles.statValue}>{jobs}</span>
          <span className={styles.statMeta}>{metrics} impact rows</span>
        </button>

        <button type="button" className={styles.statCard} onClick={() => onNavigate('metaData')}>
          <span className={styles.statLabel}>SEO Score</span>
          <span className={`${styles.statValue} ${seoScore === seoChecks.length ? styles.statGood : styles.statAccent}`}>
            {seoScore}/{seoChecks.length}
          </span>
          <span className={styles.statMeta}>Metadata checks passed</span>
        </button>

        <div className={styles.statCardStatic}>
          <span className={styles.statLabel}>API &amp; Sync</span>
          <span className={styles.statStatus}>
            <span className={dirtyCount > 0 ? styles.dotDirty : styles.dotLive} aria-hidden="true" />
            {dirtyCount > 0 ? `${dirtyCount} dirty` : 'In sync'}
          </span>
          <span className={styles.statMeta}>Updated {formattedUpdated}</span>
        </div>
      </div>

      <section className={styles.cardBlock} aria-labelledby="overview-actions-title">
        <div className={styles.cardHead}>
          <h2 id="overview-actions-title" className={styles.cardTitle}>
            Quick Actions
          </h2>
          <span className={styles.cardHint}>GET /api/portfolio · ETag cached</span>
        </div>
        <div className={styles.actionsRow}>
          <Button type="button" variant="primary" size="compact" onClick={() => onNavigate('projects')}>
            Manage Projects
          </Button>
          <Button type="button" variant="secondary" size="compact" onClick={() => onNavigate('caseStudies')}>
            Manage Case Studies
          </Button>
          <Button type="button" variant="secondary" size="compact" onClick={handleExport}>
            Export JSON Backup
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportFile(file);
              e.target.value = '';
            }}
          />
          <Button
            type="button"
            variant="secondary"
            size="compact"
            onClick={() => fileRef.current?.click()}
          >
            Import Backup
          </Button>
          <a href="/api/portfolio" target="_blank" rel="noopener noreferrer" className={styles.apiLink}>
            Inspect JSON API ↗
          </a>
        </div>
        {importError && <p className={styles.errorMsg}>{importError}</p>}
        {importSuccess && <p className={styles.successMsg}>{importSuccess}</p>}
      </section>

      <section className={styles.cardBlock} aria-labelledby="overview-sources-title">
        <div className={styles.cardHead}>
          <h2 id="overview-sources-title" className={styles.cardTitle}>
            Single-Source Data Map
          </h2>
          <span className={styles.cardHint}>Edit once, synced everywhere</span>
        </div>
        <div className={styles.sourceList}>
          {singleSources.map((src) => (
            <div key={src.name} className={styles.sourceRow}>
              <div className={styles.sourceMain}>
                <div className={styles.sourceName}>{src.name}</div>
                <div className={styles.sourceMeta}>{src.fields}</div>
              </div>
              <div className={styles.targetChips}>
                {src.targets.map((target) => (
                  <span key={target} className={styles.targetChip}>
                    {target}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className={styles.sourceEditBtn}
                onClick={() => onNavigate(src.tabId)}
              >
                Edit →
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.cardBlock} aria-labelledby="overview-seo-title">
        <div className={styles.cardHead}>
          <h2 id="overview-seo-title" className={styles.cardTitle}>
            SEO Readiness Checklist
          </h2>
          <button
            type="button"
            className={styles.sourceEditBtn}
            onClick={() => onNavigate('metaData')}
          >
            Open Site &amp; SEO →
          </button>
        </div>
        <div className={styles.seoGrid}>
          {seoChecks.map((check) => (
            <div key={check.label} className={styles.seoItem}>
              <span className={check.ok ? styles.seoPass : styles.seoWarn} aria-hidden="true">
                {check.ok ? '✓' : '!'}
              </span>
              <span>{check.label}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
