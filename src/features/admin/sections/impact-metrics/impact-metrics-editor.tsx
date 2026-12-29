'use client';

import type { ImpactMetricRow, ImpactMetricVizType, ImpactMetricsData, PortfolioData } from '@/lib/types';
import { DEFAULT_IMPACT_METRICS } from '@/lib/portfolio-defaults';
import {
  CheckboxField,
  Field,
  FieldRow,
  NumberField,
  SelectField,
  SyncNotice,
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
import type { EditorOnChange } from '@/features/admin/types';
import styles from '@/features/admin/components/panel/admin-panel.module.scss';

const VIZ_OPTIONS: Array<{ value: ImpactMetricVizType; label: string }> = [
  { value: 'progress', label: 'Progress bar' },
  { value: 'comparison', label: 'Comparison bars (before / after)' },
  { value: 'sparkline', label: 'Sparkline curve' },
  { value: 'status', label: 'Status badge (PASS)' },
];

function emptyMetricRow(): ImpactMetricRow {
  return {
    value: '100%',
    accentValue: false,
    title: 'New Outcome',
    description: 'Describe the measurable outcome.',
    vizType: 'progress',
    vizLeftLabel: 'Baseline',
    vizRightLabel: 'Target',
    vizProgress: 0.9,
  };
}

export function ImpactMetricsEditor({
  data,
  onChange,
}: {
  data: PortfolioData;
  onChange: EditorOnChange;
}) {
  const metrics: ImpactMetricsData = data.impactMetrics ?? DEFAULT_IMPACT_METRICS;
  const items = metrics.items ?? [];

  const setMetrics = (patch: Partial<ImpactMetricsData>) =>
    onChange({ ...data, impactMetrics: { ...metrics, ...patch } });

  const rowList = useSortableListState(items, (next) => setMetrics({ items: next }));

  const updateRow = (index: number, patch: Partial<ImpactMetricRow>) => {
    const next = [...items];
    next[index] = { ...next[index], ...patch };
    setMetrics({ items: next });
  };

  const addRow = () => {
    rowList.prepend();
    setMetrics({ items: [emptyMetricRow(), ...items] });
  };

  const removeRow = (index: number) => {
    rowList.removeAt(index);
    setMetrics({ items: items.filter((_, i) => i !== index) });
  };

  return (
    <div className={styles.panel}>
      <PanelHeader
        title="Impact Metrics"
        description="Scroll-unfolding outcome cards shown on the homepage between Featured Projects and Skills."
      />

      <div className={styles.settingsBlock}>
        <SyncNotice>
          Use <code>{'{years}'}</code> and <code>{'{companies}'}</code> tokens in values or
          descriptions to pull live data from About &amp; Experience without duplicating entries.
        </SyncNotice>
        <FieldRow>
          <Field
            label="Kicker label"
            value={metrics.kickerLabel ?? 'Impact Metrics'}
            onChange={(kickerLabel) => setMetrics({ kickerLabel })}
          />
          <Field
            label="Primary heading"
            value={metrics.headingPrimary}
            onChange={(headingPrimary) => setMetrics({ headingPrimary })}
          />
        </FieldRow>
        <FieldRow>
          <Field
            label="Muted heading"
            value={metrics.headingMuted}
            onChange={(headingMuted) => setMetrics({ headingMuted })}
          />
          <Field
            label="Lead copy"
            value={metrics.lead}
            onChange={(lead) => setMetrics({ lead })}
          />
        </FieldRow>
      </div>

      <SectionDivider />
      <div className={styles.listBlock}>
        <BlockHeader title="Metric Rows" count={items.length} />
        <AddListItemButton label="Add metric row" onClick={addRow} />
      </div>

      <SortableList
        ids={rowList.keys}
        onReorder={rowList.handleReorder}
        className={styles.itemList}
      >
        {items.map((item, index) => (
          <SortableListItem
            key={rowList.keys[index]}
            id={rowList.keys[index]}
            dragLabel={`Reorder ${item.title || `metric ${index + 1}`}`}
          >
            {(dragHandle) => (
              <CollapsibleGroup
                dragHandle={dragHandle}
                title={`${item.value} — ${item.title || `Metric ${index + 1}`}`}
                summary={`Visual: ${item.vizType}`}
                defaultOpen={index === 0}
                onRemove={() => removeRow(index)}
                removeLabel={`Remove ${item.title || 'metric'}`}
              >
                <FieldRow>
                  <Field
                    label="Big value"
                    value={item.value}
                    hint="Supports {years} token."
                    onChange={(value) => updateRow(index, { value })}
                  />
                  <Field
                    label="Title"
                    value={item.title}
                    onChange={(title) => updateRow(index, { title })}
                  />
                </FieldRow>
                <TextArea
                  label="Description"
                  rows={2}
                  value={item.description}
                  hint="Supports {years} and {companies} tokens."
                  onChange={(description) => updateRow(index, { description })}
                />
                <FieldRow>
                  <SelectField
                    label="Visualization"
                    value={item.vizType}
                    options={VIZ_OPTIONS}
                    onChange={(vizType) => updateRow(index, { vizType })}
                  />
                  <CheckboxField
                    label="Highlight value in brand pink"
                    checked={Boolean(item.accentValue)}
                    onChange={(accentValue) => updateRow(index, { accentValue })}
                  />
                </FieldRow>

                {item.vizType === 'progress' && (
                  <FieldRow>
                    <Field
                      label="Left label"
                      value={item.vizLeftLabel ?? ''}
                      onChange={(vizLeftLabel) => updateRow(index, { vizLeftLabel })}
                    />
                    <Field
                      label="Right label"
                      value={item.vizRightLabel ?? ''}
                      onChange={(vizRightLabel) => updateRow(index, { vizRightLabel })}
                    />
                    <NumberField
                      label="Fill ratio (0 – 1)"
                      min={0}
                      max={1}
                      step={0.02}
                      value={item.vizProgress ?? 0.92}
                      onChange={(vizProgress) => updateRow(index, { vizProgress })}
                    />
                  </FieldRow>
                )}

                {item.vizType === 'comparison' && (
                  <>
                    <FieldRow>
                      <Field
                        label="Baseline label"
                        value={item.vizCompareBaselineLabel ?? ''}
                        onChange={(vizCompareBaselineLabel) =>
                          updateRow(index, { vizCompareBaselineLabel })
                        }
                      />
                      <Field
                        label="Baseline value"
                        value={item.vizCompareBaselineValue ?? ''}
                        onChange={(vizCompareBaselineValue) =>
                          updateRow(index, { vizCompareBaselineValue })
                        }
                      />
                    </FieldRow>
                    <FieldRow>
                      <Field
                        label="Target label"
                        value={item.vizCompareTargetLabel ?? ''}
                        onChange={(vizCompareTargetLabel) =>
                          updateRow(index, { vizCompareTargetLabel })
                        }
                      />
                      <Field
                        label="Target value"
                        value={item.vizCompareTargetValue ?? ''}
                        onChange={(vizCompareTargetValue) =>
                          updateRow(index, { vizCompareTargetValue })
                        }
                      />
                    </FieldRow>
                  </>
                )}

                {item.vizType === 'status' && (
                  <FieldRow>
                    <Field
                      label="Status command / label"
                      value={item.vizStatusLabel ?? ''}
                      onChange={(vizStatusLabel) => updateRow(index, { vizStatusLabel })}
                    />
                    <Field
                      label="Status badge"
                      value={item.vizStatusBadge ?? ''}
                      onChange={(vizStatusBadge) => updateRow(index, { vizStatusBadge })}
                    />
                  </FieldRow>
                )}
              </CollapsibleGroup>
            )}
          </SortableListItem>
        ))}
      </SortableList>
    </div>
  );
}
