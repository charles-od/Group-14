import { useState } from 'react';
import { History as HistoryIcon } from 'lucide-react';
import type { Dose } from '../types';
import { useStore } from '../store';
import {
  DAY_SHORT,
  dateFrom,
  doseBadge,
  fmtTime,
  relativeDay,
  shortDate,
} from '../utils';
import { EmptyState, PageHead, Ring, SafetyNote, StatusChip } from '../ui';

type Filter = 'all' | 'taken' | 'late' | 'missed' | 'skipped';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'taken', label: 'Taken' },
  { id: 'late', label: 'Late' },
  { id: 'missed', label: 'Missed' },
  { id: 'skipped', label: 'Skipped' },
];

export function HistoryPage({ onOpenDose }: { onOpenDose: (dose: Dose) => void }) {
  const { snapshot } = useStore();
  const [filter, setFilter] = useState<Filter>('all');
  if (!snapshot) return null;

  const { days, stats } = snapshot;
  const maxTotal = Math.max(1, ...days.map((day) => day.doses.length));

  const matches = (dose: Dose) => {
    if (filter === 'all') return true;
    if (filter === 'taken') return dose.status === 'taken';
    if (filter === 'late') return dose.status === 'taken' && dose.late;
    if (filter === 'missed') return dose.status === 'missed';
    return dose.status === 'skipped';
  };

  const groups = [...days]
    .reverse()
    .map((day) => ({ date: day.date, doses: day.doses.filter(matches) }))
    .filter((group) => group.doses.length > 0);

  return (
    <>
      <PageHead
        eyebrow="Last 7 days"
        title="Dose history"
        sub="A clear record of what was taken, skipped, or missed — and when."
      />

      <div className="history-top">
        <div className="card card-pad history-ring">
          <Ring value={stats.weekAdherence} size={126} stroke={11}>
            <b>{stats.weekAdherence}%</b>
            <span>taken</span>
          </Ring>
          <div>
            <h3>Weekly adherence</h3>
            <p className="muted text-sm">
              Based on doses that have an outcome recorded over the last seven days.
            </p>
            <div className="legend">
              <span>
                <i className="legend-dot taken" />
                Taken {stats.weekTaken}
              </span>
              <span>
                <i className="legend-dot late" />
                Late {stats.weekLate}
              </span>
              <span>
                <i className="legend-dot skipped" />
                Skipped {stats.weekSkipped}
              </span>
              <span>
                <i className="legend-dot missed" />
                Missed {stats.weekMissed}
              </span>
            </div>
          </div>
        </div>

        <div className="card card-pad history-chart">
          <div className="card-head-row">
            <h3>Doses per day</h3>
            <span className="muted text-xs">Taken · Skipped · Missed · Pending</span>
          </div>
          <div className="chart">
            {days.map((day) => {
              const taken = day.doses.filter((dose) => dose.status === 'taken').length;
              const skipped = day.doses.filter((dose) => dose.status === 'skipped').length;
              const missed = day.doses.filter((dose) => dose.status === 'missed').length;
              const other = day.doses.length - taken - skipped - missed;
              return (
                <div className="chart-col" key={day.date}>
                  <div className="chart-bar" title={`${day.doses.length} doses`}>
                    {taken > 0 && (
                      <span className="seg taken" style={{ height: `${(taken / maxTotal) * 100}%` }} />
                    )}
                    {skipped > 0 && (
                      <span className="seg skipped" style={{ height: `${(skipped / maxTotal) * 100}%` }} />
                    )}
                    {missed > 0 && (
                      <span className="seg missed" style={{ height: `${(missed / maxTotal) * 100}%` }} />
                    )}
                    {other > 0 && (
                      <span className="seg pending" style={{ height: `${(other / maxTotal) * 100}%` }} />
                    )}
                  </div>
                  <span className="chart-day">{DAY_SHORT[dateFrom(day.date).getDay()]}</span>
                  <span className="chart-date">{dateFrom(day.date).getDate()}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <h2>Dose log</h2>
          <div className="filter-row">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip${filter === item.id ? ' on' : ''}`}
                onClick={() => setFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {groups.length ? (
          <div className="log">
            {groups.map((group) => {
              const rel = relativeDay(group.date);
              const full = shortDate(dateFrom(group.date));
              return (
              <div className="log-group" key={group.date}>
                <p className="log-date">
                  {rel === full ? rel : `${rel} · ${full}`}
                </p>
                {group.doses.map((dose) => {
                  const badge = doseBadge(dose);
                  return (
                    <button
                      key={dose.key}
                      type="button"
                      className="log-row"
                      onClick={() => onOpenDose(dose)}
                    >
                      <span className="med-swatch" style={{ background: dose.color }} />
                      <span className="log-main">
                        <b>{dose.name}</b>
                        <span>
                          {fmtTime(dose.time)} · {dose.dosage} · {dose.form}
                        </span>
                      </span>
                      <span className="log-side">
                        <StatusChip tone={badge.tone}>{badge.label}</StatusChip>
                      </span>
                    </button>
                  );
                })}
              </div>
              );
            })}
          </div>
        ) : (
          <div className="card">
            <EmptyState icon={<HistoryIcon size={22} />} title="No doses match this filter">
              Try another status to see more of your history.
            </EmptyState>
          </div>
        )}
      </section>

      <div style={{ marginTop: 20 }}>
        <SafetyNote>
          If you are not sure whether you took a dose, do not take another one — follow your doctor or
          pharmacist’s advice. DoseCare records what you enter and does not make clinical decisions.
        </SafetyNote>
      </div>
    </>
  );
}
