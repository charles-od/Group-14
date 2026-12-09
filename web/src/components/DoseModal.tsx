import { useEffect, useState } from 'react';
import { AlarmClock, Bell, Check, Clock3, SkipForward } from 'lucide-react';
import type { Dose } from '../types';
import { useStore } from '../store';
import {
  doseBadge,
  fmtClock,
  fmtTime,
  foodLabel,
  minutesOverdue,
  relativeDay,
} from '../utils';
import { Btn, Modal, ModalClose, SafetyNote, StatusChip } from '../ui';

export function DoseModal({
  dose,
  reminder,
  onClose,
}: {
  dose: Dose | null;
  reminder: boolean;
  onClose: () => void;
}) {
  const { snapshot, recordDose } = useStore();
  const [step, setStep] = useState<'view' | 'taken' | 'skip'>('view');

  useEffect(() => {
    setStep('view');
  }, [dose?.key]);

  if (!dose) return null;

  const settings = snapshot?.settings ?? { snoozeMinutes: 10, followUpMinutes: 10 };
  const badge = doseBadge(dose);
  const isDone = dose.status === 'taken' || dose.status === 'skipped' || dose.status === 'missed';
  const canAct = !isDone;
  const overdue = minutesOverdue(dose);

  const perform = (action: 'taken' | 'snooze' | 'skipped') => {
    recordDose(dose, action);
    onClose();
  };

  const title = reminder
    ? dose.reminder === 'follow-up'
      ? 'This dose is still pending'
      : 'Time for your medicine'
    : 'Dose details';

  return (
    <Modal open onClose={onClose} label={title}>
      <div className="modal-head">
        <div>
          <p className="eyebrow">
            {reminder
              ? dose.reminder === 'follow-up'
                ? 'Follow-up reminder'
                : 'Medication reminder'
              : 'Dose details'}
          </p>
          <h2>{title}</h2>
        </div>
        <ModalClose onClick={onClose} />
      </div>

      {reminder && (
        <div className="reminder-banner">
          <span className="reminder-icon">
            {dose.reminder === 'follow-up' ? <AlarmClock size={20} /> : <Bell size={20} />}
          </span>
          <div>
            {dose.reminder === 'follow-up' ? (
              <b>Due {overdue} min ago and not yet recorded</b>
            ) : (
              <b>Scheduled for {fmtTime(dose.time)}</b>
            )}
            <span>Record an outcome so your history stays accurate.</span>
          </div>
        </div>
      )}

      <div className="rx-card">
        <div className="rx-head">
          <span className="med-swatch" style={{ background: dose.color }} />
          <div className="rx-title">
            <b>{dose.name}</b>
            <span>
              {dose.dosage} · {dose.form}
            </span>
          </div>
          <StatusChip tone={badge.tone}>{badge.label}</StatusChip>
        </div>
        <div className="rx-grid">
          <div>
            <span className="rx-label">Scheduled</span>
            <b>
              {fmtTime(dose.time)} · {relativeDay(dose.date)}
            </b>
          </div>
          <div>
            <span className="rx-label">Food</span>
            <b>{foodLabel(dose.foodRelation)}</b>
          </div>
          {dose.prescriber && (
            <div>
              <span className="rx-label">Prescribed by</span>
              <b>{dose.prescriber}</b>
            </div>
          )}
        </div>
        {dose.instructions && <p className="rx-instructions">“{dose.instructions}”</p>}
      </div>

      {step === 'taken' || step === 'skip' ? (
        <div className="confirm-box">
          <h3>{step === 'taken' ? 'Confirm this dose' : 'Skip this dose?'}</h3>
          {step === 'taken' ? (
            <p>
              Record <b>{dose.name}</b> as taken at <b>{fmtClock(Date.now())}</b>?
            </p>
          ) : (
            <p>This records that you did not take this dose. Your history will show it as skipped.</p>
          )}
          <div className="action-grid">
            <Btn
              variant={step === 'taken' ? 'primary' : 'danger'}
              onClick={() => perform(step === 'taken' ? 'taken' : 'skipped')}
            >
              {step === 'taken' ? 'Yes, record dose' : 'Yes, skip dose'}
            </Btn>
            <Btn variant="ghost" onClick={() => setStep('view')}>
              Go back
            </Btn>
          </div>
        </div>
      ) : canAct ? (
        <div className="action-stack">
          {dose.status === 'snoozed' && (
            <div className="soft-note">
              Snoozed until {fmtClock(dose.dueAt)}. Record it early if you have already taken it.
            </div>
          )}
          <Btn size="lg" block onClick={() => setStep('taken')}>
            <Check size={18} />
            I took this dose
          </Btn>
          <div className={`action-grid${dose.status === 'snoozed' ? ' action-grid-2' : ' action-grid-3'}`}>
            {dose.status === 'due' && (
              <Btn variant="soft" onClick={() => perform('snooze')}>
                <Clock3 size={16} />
                Snooze {settings.snoozeMinutes} min
              </Btn>
            )}
            <Btn variant="ghost" onClick={() => setStep('skip')}>
              <SkipForward size={16} />
              Skip this dose
            </Btn>
          </div>
        </div>
      ) : (
        <div className="recorded-box">
          <b>
            {dose.status === 'taken'
              ? `Recorded as taken at ${fmtClock(dose.actedAt)}${dose.late ? ' (late)' : ''}.`
              : dose.status === 'skipped'
                ? `Recorded as skipped at ${fmtClock(dose.actedAt)}.`
                : dose.status === 'missed'
                  ? 'No outcome was recorded for this dose.'
                  : `Scheduled for ${fmtTime(dose.time)}. You can record it when it is due.`}
          </b>
          {dose.status === 'taken' && (
            <p>If you are not sure whether you took it, do not take another dose. Check with your doctor or pharmacist.</p>
          )}
          {dose.status === 'missed' && (
            <p>If you are unsure what to do about this dose, follow the directions from your doctor or pharmacist.</p>
          )}
          <Btn variant="ghost" block onClick={onClose}>
            Close
          </Btn>
        </div>
      )}

      {reminder && canAct && step === 'view' && (
        <p className="modal-note">
          If you close this, we will follow up again in {settings.followUpMinutes} minutes until you
          record an outcome.
        </p>
      )}

      <SafetyNote />
    </Modal>
  );
}
