import type { Dose } from '../types';
import { useStore } from '../store';
import {
  doseBadge,
  fmtTime,
  foodLabel,
  minutesOverdue,
  relativeDay,
} from '../utils';
import { Btn, StatusChip } from '../ui';

export function DoseRow({
  dose,
  now,
  onOpen,
  compact,
}: {
  dose: Dose;
  now: number;
  onOpen: (dose: Dose) => void;
  compact?: boolean;
}) {
  const { recordDose } = useStore();
  const badge = doseBadge(dose);
  const actionable = dose.status === 'due';

  return (
    <div
      className={`dose-row${actionable ? ' is-due' : ''}${compact ? ' compact' : ''}`}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(dose)}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onOpen(dose);
        }
      }}
      aria-label={`${dose.name}, ${fmtTime(dose.time)}, ${badge.label}`}
    >
      <div className="dose-time">
        <strong>{fmtTime(dose.time)}</strong>
        <small>
          {actionable
            ? minutesOverdue(dose, now) > 0
              ? `${minutesOverdue(dose, now)} min late`
              : 'Due now'
            : relativeDay(dose.date)}
        </small>
      </div>
      <span className="dose-pip" style={{ background: dose.color }} />
      <div className="dose-main">
        <b>{dose.name}</b>
        <span>
          {dose.dosage} · {dose.form} · {foodLabel(dose.foodRelation)}
        </span>
      </div>
      <div className="dose-side" onClick={(event) => event.stopPropagation()}>
        {actionable ? (
          <div className="dose-actions">
            <Btn size="sm" onClick={() => recordDose(dose, 'taken')}>
              Took it
            </Btn>
            <Btn size="sm" variant="soft" onClick={() => recordDose(dose, 'snooze')}>
              Snooze
            </Btn>
            <Btn size="sm" variant="ghost" onClick={() => recordDose(dose, 'skipped')}>
              Skip
            </Btn>
          </div>
        ) : (
          <StatusChip tone={badge.tone}>{badge.label}</StatusChip>
        )}
      </div>
    </div>
  );
}
