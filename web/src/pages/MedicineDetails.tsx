import {
  ChevronLeft,
  Clock3,
  NotebookPen,
  Pencil,
  Pill,
} from 'lucide-react';
import type { Dose, Med } from '../types';
import { useStore } from '../store';
import {
  DAY_LONG,
  DAY_ORDER,
  daysSummary,
  doseBadge,
  fmtClock,
  fmtTime,
  foodLabel,
  relativeDay,
} from '../utils';
import { Btn, EmptyState, SafetyNote, StatusChip } from '../ui';

export function MedicineDetails({
  medId,
  onBack,
  onEdit,
  onOpenDose,
}: {
  medId: string;
  onBack: () => void;
  onEdit: (med: Med) => void;
  onOpenDose: (dose: Dose) => void;
}) {
  const { snapshot } = useStore();
  if (!snapshot) return null;

  const med = snapshot.meds.find((item) => item.id === medId);
  if (!med) {
    return (
      <div className="card">
        <EmptyState
          icon={<Pill size={22} />}
          title="This medicine is no longer in your plan"
          action={
            <Btn variant="soft" size="sm" onClick={onBack}>
              Back to medicines
            </Btn>
          }
        >
          It may have been removed.
        </EmptyState>
      </div>
    );
  }

  const history = snapshot.days
    .flatMap((day) => day.doses)
    .filter((dose) => dose.medId === med.id)
    .sort((a, b) => b.scheduledAt - a.scheduledAt);
  const recent = history.slice(0, 8);
  const lastRecorded = history.find((dose) => dose.actedAt);
  const taken = history.filter((dose) => dose.status === 'taken').length;
  const skipped = history.filter((dose) => dose.status === 'skipped').length;
  const missed = history.filter((dose) => dose.status === 'missed').length;
  const late = history.filter((dose) => dose.status === 'taken' && dose.late).length;

  return (
    <>
      <button type="button" className="back" onClick={onBack}>
        <ChevronLeft size={16} />
        All medicines
      </button>

      <div className="page-head">
        <div className="detail-title">
          <span className="med-swatch med-swatch-lg" style={{ background: med.color }} />
          <div>
            <p className="eyebrow">Medicine details</p>
            <h1>{med.name}</h1>
            <p className="page-sub">
              {med.dosage} · {med.form} · {daysSummary(med.days)}
            </p>
          </div>
        </div>
        <div className="page-head-right">
          <Btn variant="ghost" onClick={() => onEdit(med)}>
            <Pencil size={15} />
            Edit
          </Btn>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-col">
          <div className="instruction-card">
            <p className="eyebrow">How to take it</p>
            <span className="food-pill">{foodLabel(med.foodRelation)}</span>
            <p className={`instruction-text${med.instructions ? '' : ' faint'}`}>
              {med.instructions || 'No extra instructions recorded.'}
            </p>
            {med.prescriber && (
              <p className="prescriber">
                <NotebookPen size={15} />
                Prescribed by {med.prescriber}
              </p>
            )}
          </div>

          <div className="card card-pad" style={{ marginTop: 16 }}>
            <div className="card-head-row">
              <h3>Reminder times</h3>
              <span className="muted text-xs">{daysSummary(med.days)}</span>
            </div>
            <div className="med-times">
              {med.times.map((time) => (
                <span key={time} className="time-chip large">
                  <Clock3 size={13} />
                  {fmtTime(time)}
                </span>
              ))}
            </div>
            <div className="day-list">
              {DAY_ORDER.map((day) => (
                <span key={day} className={`day-tag${med.days.includes(day) ? ' on' : ''}`}>
                  {DAY_LONG[day].slice(0, 3)}
                </span>
              ))}
            </div>
            <p className="muted text-xs" style={{ marginBottom: 0 }}>
              If you do not record an outcome, reminders follow up every{' '}
              {snapshot.settings.followUpMinutes} minutes. Doses stay pending until you record Taken,
              Snoozed, or Skipped.
            </p>
          </div>

          <div style={{ marginTop: 16 }}>
            <SafetyNote>
              Use this medicine exactly as your healthcare professional told you. DoseCare stores the
              instructions you enter and does not change them. If the directions look different from
              your prescription, or you are unsure, check with your doctor or pharmacist.
            </SafetyNote>
          </div>
        </div>

        <div className="detail-col">
          <div className="card card-pad">
            <div className="card-head-row">
              <h3>Recent doses</h3>
              <span className="muted text-xs">Last 7 days</span>
            </div>
            <div className="mini-stats four">
              <div>
                <b>{taken}</b>
                <span>Taken</span>
              </div>
              <div>
                <b>{late}</b>
                <span>Late</span>
              </div>
              <div>
                <b>{skipped}</b>
                <span>Skipped</span>
              </div>
              <div>
                <b>{missed}</b>
                <span>Missed</span>
              </div>
            </div>
            <div className="recent-list">
              {recent.length ? (
                recent.map((dose) => {
                  const badge = doseBadge(dose);
                  return (
                    <button
                      key={dose.key}
                      type="button"
                      className="recent-row"
                      onClick={() => onOpenDose(dose)}
                    >
                      <span className="recent-when">
                        <b>{fmtTime(dose.time)}</b>
                        <span>{relativeDay(dose.date)}</span>
                      </span>
                      <StatusChip tone={badge.tone}>{badge.label}</StatusChip>
                    </button>
                  );
                })
              ) : (
                <p className="muted text-sm">No doses recorded yet.</p>
              )}
            </div>
            {lastRecorded && (
              <p className="muted text-xs" style={{ marginBottom: 0 }}>
                Latest recorded: {fmtClock(lastRecorded.actedAt)}.
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
