import { useState } from 'react';
import { CalendarDays, Plus } from 'lucide-react';
import type { Dose } from '../types';
import { useNow, useStore } from '../store';
import { DAY_SHORT, dateFrom, daysSummary, fmtTime, relativeDay, todayIso } from '../utils';
import { Btn, EmptyState, PageHead } from '../ui';
import { DoseRow } from '../components/DoseRow';

export function Schedule({
  onOpenDose,
  onOpenMed,
  onAddMed,
}: {
  onOpenDose: (dose: Dose) => void;
  onOpenMed: (id: string) => void;
  onAddMed: () => void;
}) {
  const { snapshot } = useStore();
  const now = useNow(30000);
  const [selected, setSelected] = useState(todayIso());
  if (!snapshot) return null;

  const { days, meds } = snapshot;
  const selectedDay = days.find((day) => day.date === selected) ?? days[days.length - 1];

  return (
    <>
      <PageHead
        eyebrow="Weekly schedule"
        title="Your medication schedule"
        sub="Check any day, see its doses, and confirm what you took."
        right={
          <Btn onClick={onAddMed}>
            <Plus size={16} />
            Add medicine
          </Btn>
        }
      />

      <div className="card card-pad">
        <div className="week">
          {days.map((day) => {
            const weekday = dateFrom(day.date).getDay();
            const isActive = day.date === selectedDay?.date;
            return (
              <button
                key={day.date}
                type="button"
                className={`day-btn${isActive ? ' active' : ''}`}
                onClick={() => setSelected(day.date)}
                aria-pressed={isActive}
              >
                <span>{DAY_SHORT[weekday]}</span>
                <b>{dateFrom(day.date).getDate()}</b>
                <span className="day-dots">
                  {day.doses.slice(0, 4).map((dose) => (
                    <span key={dose.key} className={`dot ${dose.status}`} />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="section">
        <div className="section-head">
          <h2>{selectedDay ? relativeDay(selectedDay.date) : 'Selected day'}</h2>
          <span className="section-note">
            {selectedDay?.doses.length ?? 0} dose{(selectedDay?.doses.length ?? 0) === 1 ? '' : 's'}
          </span>
        </div>
        {selectedDay && selectedDay.doses.length ? (
          <div className="dose-list">
            {selectedDay.doses.map((dose) => (
              <DoseRow key={dose.key} dose={dose} now={now} onOpen={onOpenDose} />
            ))}
          </div>
        ) : (
          <div className="card">
            <EmptyState
              icon={<CalendarDays size={22} />}
              title="No doses on this day"
              action={
                <Btn variant="soft" size="sm" onClick={onAddMed}>
                  Add a medicine
                </Btn>
              }
            >
              Whichever days and times you choose will appear here.
            </EmptyState>
          </div>
        )}
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Weekly plan</h2>
          <span className="section-note">{meds.length} medicine{meds.length === 1 ? '' : 's'}</span>
        </div>
        {meds.length ? (
          <div className="card plan-list">
            {meds.map((med) => (
              <button key={med.id} type="button" className="plan-row" onClick={() => onOpenMed(med.id)}>
                <span className="med-swatch" style={{ background: med.color }} />
                <span className="plan-main">
                  <b>{med.name}</b>
                  <span>
                    {med.dosage} · {med.form} · {med.instructions || 'No extra instructions'}
                  </span>
                </span>
                <span className="plan-times">
                  {med.times.map((time) => (
                    <span key={time} className="time-chip">
                      {fmtTime(time)}
                    </span>
                  ))}
                </span>
                <span className="plan-days">{daysSummary(med.days)}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="card">
            <EmptyState
              icon={<Plus size={22} />}
              title="Your weekly plan is empty"
              action={
                <Btn variant="soft" size="sm" onClick={onAddMed}>
                  Add your first medicine
                </Btn>
              }
            >
              Add a medicine and choose the days and times it should be taken.
            </EmptyState>
          </div>
        )}
      </section>
    </>
  );
}
