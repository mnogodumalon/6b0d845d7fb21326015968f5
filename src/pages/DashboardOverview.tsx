import { useMemo, useState } from 'react';
import { format, subDays } from 'date-fns';
import { IconMapPin, IconPlus, IconPencil, IconTags, IconSpeakerphone, IconClockPlus } from '@tabler/icons-react';
import type { DashboardData } from '@/hooks/useDashboardData';
import { useEntityCrud } from '@/components/EntityCrud';
import type { EnrichedStandorte } from '@/types/enriched';
import { DashboardGrid } from '@/components/DashboardGrid';
import { StatStrip, StatStripItem } from '@/components/StatCard';
import { WorkList } from '@/components/WorkList';
import { Button } from '@/components/ui/button';
import { MapWidget, type MapMarker } from '@/components/widgets/MapWidget';
import { ChartWidget, type ChartRow, type ChartSegment } from '@/components/widgets/ChartWidget';
import { formatDate } from '@/lib/formatters';
import { useClock, gruss, namen } from '@/lib/polish';
import { tx, appLabel } from '@/i18n';
import { countOf } from '@/config/plan';

type StateFilter = 'all' | 'neu' | 'ohnepos';

// Composition: hero = none (no urgent signal) — the map is the primary surface.
// Layout 'split': KPI strip on top, map left, aside rail with recent reports,
// per-purpose chart and the purposes management. Mobile: aside lists first, map below.
export default function DashboardOverview({ data }: { data: DashboardData }) {
  const { zwecke } = data;
  const crud = useEntityCrud(data);
  const enrichedStandorte = crud.enriched.standorte;
  const clock = useClock();
  const [stateFilter, setStateFilter] = useState<StateFilter>('all');
  const [sel, setSel] = useState<ChartSegment<EnrichedStandorte> | null>(null);

  const weekAgo = format(subDays(clock, 7), 'yyyy-MM-dd');

  const sorted = useMemo(
    () => [...enrichedStandorte].sort((a, b) => (b.createdat ?? '').localeCompare(a.createdat ?? '')),
    [enrichedStandorte],
  );
  const hasPos = (s: EnrichedStandorte) => !!s.fields.position && Number.isFinite(s.fields.position.lat);
  const isNeu = (s: EnrichedStandorte) => (s.createdat ?? '').slice(0, 10) >= weekAgo;
  const neu = sorted.filter(isNeu);
  const ohnePos = sorted.filter(s => !hasPos(s));

  const rows: ChartRow<EnrichedStandorte>[] = sorted.map(s => ({ id: `standort:${s.record_id}`, data: s }));
  const visible = sorted.filter(s => {
    if (stateFilter === 'neu' && !isNeu(s)) return false;
    if (stateFilter === 'ohnepos' && hasPos(s)) return false;
    if (sel && !sel.test({ id: `standort:${s.record_id}`, data: s })) return false;
    return true;
  });

  const titleOf = (s: EnrichedStandorte) =>
    s.fields.titel || [s.fields.strasse, s.fields.hausnummer].filter(Boolean).join(' ') || s.fields.ort || tx('Ohne Titel');

  const markers: MapMarker[] = visible.flatMap(s => {
    const geo = s.fields.position;
    if (!geo) return [];
    return [{
      id: `standort:${s.record_id}`,
      lat: geo.lat,
      long: geo.long,
      title: titleOf(s),
      subtitle: s.zweckName || geo.info,
      tone: s.zweckName ? 'primary' : 'warning',
    }];
  });

  const countByZweck = (id: string) =>
    enrichedStandorte.filter(s => s.fields.zweck && s.fields.zweck.endsWith(`/${id}`)).length;

  const recent = sorted.slice(0, 6);
  const melder = (s: EnrichedStandorte) =>
    [s.fields.melder_vorname, s.fields.melder_nachname].filter(Boolean).join(' ');

  const contextLine = (() => {
    if (sorted.length === 0) return tx('Noch keine Standorte — melde den ersten oder teile das Formular.');
    const names = namen(recent.slice(0, 3).map(s => titleOf(s)), 3);
    if (neu.length > 0) return tx`Zuletzt gemeldet: ${names} — ${countOf('standorte', neu.length, appLabel('standorte'))} in den letzten 7 Tagen.`;
    return tx`Zuletzt gemeldet: ${names} — in dieser Woche kam nichts Neues dazu.`;
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">{gruss(clock)}</h1>
          <p className="text-sm text-muted-foreground">{contextLine}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <a href="#/intents/standort-melden">
              <IconSpeakerphone size={16} className="shrink-0" />
              {tx('Standort melden')}
            </a>
          </Button>
          {crud.standorte.canWrite && (
            <Button onClick={() => crud.standorte.openCreate({})}>
              <IconPlus size={16} className="shrink-0" />
              {tx('Standort erfassen')}
            </Button>
          )}
        </div>
      </div>

      <DashboardGrid
        variant="split"
        kpis={
          <StatStrip>
            <StatStripItem
              title={tx('Alle Standorte')}
              value={sorted.length}
              icon={<IconMapPin size={16} className="text-muted-foreground" />}
              onClick={() => setStateFilter('all')}
              active={stateFilter === 'all'}
            />
            <StatStripItem
              title={tx('Neu (7 Tage)')}
              value={neu.length}
              icon={<IconClockPlus size={16} className="text-muted-foreground" />}
              tone={neu.length > 0 ? 'primary' : 'default'}
              onClick={() => setStateFilter(f => (f === 'neu' ? 'all' : 'neu'))}
              active={stateFilter === 'neu'}
            />
            <StatStripItem
              title={tx('Ohne Position')}
              value={ohnePos.length}
              tone={ohnePos.length > 0 ? 'warning' : 'default'}
              onClick={() => setStateFilter(f => (f === 'ohnepos' ? 'all' : 'ohnepos'))}
              active={stateFilter === 'ohnepos'}
            />
          </StatStrip>
        }
        primary={
          <MapWidget
            markers={markers}
            onMarkerClick={m => {
              const rec = enrichedStandorte.find(s => `standort:${s.record_id}` === m.id);
              if (rec) crud.standorte.openDetail(rec);
            }}
            onMapPointClick={crud.standorte.canWrite
              ? ({ lat, long }) => crud.standorte.openCreate({ position: { lat, long } })
              : undefined}
            legend={[
              { label: tx('Mit Zweck'), tone: 'primary' },
              { label: tx('Ohne Zweck'), tone: 'warning' },
            ]}
          />
        }
        aside={
          <>
            <WorkList
              title={tx('Zuletzt gemeldet')}
              icon={<IconClockPlus size={16} />}
              items={recent.map(s => ({
                id: s.record_id,
                title: titleOf(s),
                secondLine: (
                  <>
                    <span className="font-medium text-foreground">{s.zweckName || tx('Ohne Zweck')}</span>
                    <span className="text-muted-foreground">
                      {' · '}{formatDate(s.createdat)}{melder(s) ? ` · ${melder(s)}` : ''}
                    </span>
                  </>
                ),
                action: crud.standorte.canWrite
                  ? { label: tx('Prüfen'), onClick: () => crud.standorte.openEdit(s) }
                  : undefined,
              }))}
              onItemClick={id => {
                const r = enrichedStandorte.find(s => s.record_id === id);
                if (r) crud.standorte.openDetail(r);
              }}
              max={6}
              empty={{ text: tx('Noch nichts gemeldet — teile das öffentliche Formular.') }}
            />
            <ChartWidget<EnrichedStandorte>
              title={tx('Standorte je Zweck')}
              rows={rows}
              dimension={{ kind: 'category', accessor: r => r.data.zweckName || null, label: tx('Zweck') }}
              interaction={{ mode: 'filter', selectedKey: sel?.key ?? null, onSelect: setSel }}
            />
            <div className="overflow-hidden rounded-xl border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <IconTags size={16} className="shrink-0" />
                  {tx('Zwecke pflegen')}
                </h2>
                {crud.zwecke.canWrite && (
                  <Button size="sm" variant="outline" onClick={() => crud.zwecke.openCreate({})}>
                    <IconPlus size={14} className="shrink-0" />
                    {tx('Neuer Zweck')}
                  </Button>
                )}
              </div>
              {zwecke.length === 0 ? (
                <p className="px-4 py-6 text-sm text-muted-foreground">
                  {tx('Noch keine Zwecke — lege z. B. „E-Auto-Ladestellen“ an.')}
                </p>
              ) : (
                <ul className="divide-y">
                  {zwecke.map(z => (
                    <li key={z.record_id} className="flex items-center gap-2 px-4 py-2">
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => crud.zwecke.openDetail(z)}
                      >
                        <div className="truncate text-sm font-medium">{z.fields.bezeichnung || tx('Ohne Bezeichnung')}</div>
                        <div className="text-xs text-muted-foreground">
                          {countOf('standorte', countByZweck(z.record_id), appLabel('standorte'))}
                        </div>
                      </button>
                      {crud.zwecke.canWrite && (
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={tx('Bearbeiten')}
                          onClick={() => crud.zwecke.openEdit(z)}
                        >
                          <IconPencil size={16} />
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        }
      />
      {crud.surfaces}
    </div>
  );
}
