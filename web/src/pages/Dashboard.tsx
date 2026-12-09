import {
  AlarmClock,
  CheckCircle2,
  ChevronRight,
  Plus,
  Wifi,
} from 'lucide-react';
import type { Dose, Med } from '../types';
import { useNow, useStore } from '../store';
import {
  countdown,
  fmtClock,
  fmtTime,
  foodLabel,
  greeting,
  longDate,
  minutesOverdue,
  relativeDay,
} from '../utils';
import { Btn, ConnectionPill, EmptyState, PageHead, Ring } from '../ui';
import { DoseRow } from '../components/DoseRow';

export function Dashboard({
  onOpenDose,
  onOpenMed,
  onAddMed,
}: {
  onOpenDose: (dose: Dose) => void;
  onOpenMed: (id: string) => void;
  onAddMed: () => void;
}) {
  const { snapshot, connected, recordDose, reviewDose } = useStore();
  const now = useNow(1000);
  if (!snapshot) return null;

  const { user, today, next, stats, meds, devices } = snapshot;
  const due = today.filter((dose) => dose.status === 'due');
  const firstName = user?.name.split(' ')[0] ?? 'there';
  const nextMs = next ? next.dueAt - now : 0;
  const nextIsDue = next?.status === 'due';
  const nextIsSnoozed = next?.status === 'snoozed';
  const progress = stats.todayTotal ? Math.round((stats.todayTaken / stats.todayTotal) * 100) : 100;

  return (
    <>
      <PageHead
        eyebrow={longDate(new Date())}
        title={`${greeting()}, ${firstName}`}
        sub="Here is your medication plan for today."
        right={<ConnectionPill connected={connected} devices={devices} />}
      />

      {due.length > 0 && (
        <div className="attention">
          <span className="attention-icon">
            <AlarmClock size={20} />
          </span>
          <div className="attention-copy">
            <b>
              {due.length} dose{due.length === 1 ? ' needs' : 's need'} your attention
            </b>
            <span>
              The earliest was due at {fmtTime(due[0].time)}
              {minutesOverdue(due[0], now) > 0 ? ` (${minutesOverdue(due[0], now)} min ago)` : ''}. Record
              what happened so your history stays accurate.
            </span>
          </div>
          <Btn variant="ghost" size="sm" onClick={() => reviewDose(due[0])}>
            Review
          </Btn>
        </div>
      )}

      <div className="dash-grid">
        <div className="dash-main">
          <section className="section">
            <div className="section-head">
              <h2>Today’s plan</h2>
              <span className="section-note">
                {stats.todayTaken} of {stats.todayTotal} recorded
              </span>
            </div>
            {today.length ? (
              <>
                <div className="dose-list">
                  {today.map((dose) => (
                    <DoseRow key={dose.key} dose={dose} now={now} onOpen={onOpenDose} />
                  ))}
                </div>
                <div style={{ marginTop: 10 }}>
                  <Btn variant="ghost" block onClick={onAddMed}>
                    <Plus size={16} />
                    Add medicine
                  </Btn>
                </div>
              </>
            ) : (
              <div className="card">
                <EmptyState
                  icon={<Plus size={22} />}
                  title="No doses scheduled today"
                  action={
                    <Btn variant="soft" size="sm" onClick={onAddMed}>
                      Add a medicine
                    </Btn>
                  }
                >
                  Add a medicine with its reminder times to start building your plan.
                </EmptyState>
              </div>
            )}
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Your instructions</h2>
              <button type="button" className="link-btn" onClick={() => meds[0] && onOpenMed(meds[0].id)}>
                View medicines
              </button>
            </div>
            <div className="card quick-rx">
              {meds.length ? (
                meds.slice(0, 3).map((med: Med) => (
                  <button key={med.id} type="button" className="quick-rx-row" onClick={() => onOpenMed(med.id)}>
                    <span className="med-swatch" style={{ background: med.color }} />
                    <span className="quick-rx-text">
                      <b>{med.name}</b>
                      <span>
                        {foodLabel(med.foodRelation)}
                        {med.instructions ? ` · ${med.instructions}` : ''}
                      </span>
                    </span>
                    <ChevronRight size={17} />
                  </button>
                ))
              ) : (
                <p className="muted text-sm" style={{ padding: '16px 18px', margin: 0 }}>
                  No medicines yet. Add one to keep its instructions handy.
                </p>
              )}
            </div>
          </section>
        </div>

        <aside className="dash-rail">
          <div className="next-card">
            <p className="next-eyebrow">Next dose</p>
            {next ? (
              <>
                <div className="next-time">{fmtTime(next.time)}</div>
                <div className="next-day">
                  {relativeDay(next.date)}
                  {nextIsSnoozed ? ` · snoozed until ${fmtClock(next.dueAt)}` : ''}
                </div>
                <h3>{next.name}</h3>
                <p className="next-caption">
                  {next.dosage} · {next.form} · {foodLabel(next.foodRelation)}
                </p>
                <p className="next-countdown">
                  {nextIsDue
                    ? minutesOverdue(next, now) > 0
                      ? `Due ${minutesOverdue(next, now)} min ago`
                      : 'Due now'
                    : nextIsSnoozed
                      ? 'Snoozed'
                      : countdown(nextMs)}
                </p>
                {next.instructions && <p className="next-instruction">“{next.instructions}”</p>}
                <div className="next-actions">
                  {nextIsDue ? (
                    <>
                      <Btn variant="light" size="sm" onClick={() => onOpenDose(next)}>
                        I took it
                      </Btn>
                      <Btn variant="darkGhost" size="sm" onClick={() => recordDose(next, 'snooze')}>
                        Snooze
                      </Btn>
                    </>
                  ) : (
                    <Btn variant="darkGhost" size="sm" onClick={() => onOpenDose(next)}>
                      View dose
                    </Btn>
                  )}
                </div>
              </>
            ) : (
              <div className="next-empty">
                <CheckCircle2 size={26} />
                <b>All caught up</b>
                <span>No doses left to record in the next 7 days.</span>
              </div>
            )}
          </div>

          <div className="card card-pad">
            <div className="card-head-row">
              <h3>Today’s progress</h3>
              <span className="muted text-xs">This week {stats.weekAdherence}%</span>
            </div>
            <div className="progress-line">
              <Ring value={progress} size={104}>
                <b>{progress}%</b>
                <span>today</span>
              </Ring>
              <div className="progress-copy">
                <b>
                  {stats.todayTaken}/{stats.todayTotal} doses taken
                </b>
                <span>
                  {stats.todayDue > 0
                    ? `${stats.todayDue} still need an outcome`
                    : 'Everything due so far is recorded'}
                </span>
                <div className="mini-stats">
                  <div>
                    <b>{stats.weekTaken}</b>
                    <span>Taken</span>
                  </div>
                  <div>
                    <b>{stats.weekLate}</b>
                    <span>Late</span>
                  </div>
                  <div>
                    <b>{stats.weekMissed}</b>
                    <span>Missed</span>
                  </div>
                </div>
              </div>
            </div>
            <p className="muted text-xs" style={{ marginBottom: 0 }}>
              Late doses are included in “Taken”. A dose stays pending until you record an outcome.
            </p>
          </div>

          <div className="card card-pad sync-card">
            <div className="sync-top">
              <span className="sync-ic">
                <Wifi size={18} />
              </span>
              <div>
                <b>Real-time sync</b>
                <span>
                  {devices} device{devices === 1 ? '' : 's'} connected
                </span>
              </div>
            </div>
            <p className="muted text-xs">
              Open DoseCare in another tab or on your phone — recorded doses appear everywhere
              instantly.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
