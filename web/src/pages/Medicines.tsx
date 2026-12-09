import { useState } from 'react';
import { Pencil, Pill, Plus, Trash2 } from 'lucide-react';
import type { Med } from '../types';
import { useStore } from '../store';
import { daysSummary, fmtTime, foodLabel } from '../utils';
import { Btn, ConfirmDialog, EmptyState, PageHead } from '../ui';

export function Medicines({
  onAdd,
  onEdit,
  onOpen,
}: {
  onAdd: () => void;
  onEdit: (med: Med) => void;
  onOpen: (id: string) => void;
}) {
  const { snapshot, deleteMed, toast } = useStore();
  const [deleting, setDeleting] = useState<Med | null>(null);
  if (!snapshot) return null;

  const { meds } = snapshot;

  return (
    <>
      <PageHead
        eyebrow="Medication details"
        title="Your medicines"
        sub="Keep each medicine, its instructions, and reminder times in one place."
        right={
          <Btn onClick={onAdd}>
            <Plus size={16} />
            Add medicine
          </Btn>
        }
      />

      {meds.length ? (
        <div className="med-grid">
          {meds.map((med) => (
            <div key={med.id} className="card med-card" onClick={() => onOpen(med.id)}>
              <div className="med-head">
                <span className="med-swatch" style={{ background: med.color }} />
                <div className="med-head-text">
                  <h3>{med.name}</h3>
                  <p>
                    {med.dosage} · {med.form}
                  </p>
                </div>
                <div className="med-actions" onClick={(event) => event.stopPropagation()}>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={() => onEdit(med)}
                    aria-label={`Edit ${med.name}`}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={() => setDeleting(med)}
                    aria-label={`Delete ${med.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <p className={`med-instructions${med.instructions ? '' : ' faint'}`}>
                {med.instructions || 'No extra instructions added.'}
              </p>

              <div className="med-tags">
                <span className="tag">{foodLabel(med.foodRelation)}</span>
                <span className="tag">{daysSummary(med.days)}</span>
                {med.prescriber && <span className="tag">{med.prescriber}</span>}
              </div>

              <div className="med-times">
                {med.times.map((time) => (
                  <span key={time} className="time-chip">
                    {fmtTime(time)}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card">
          <EmptyState
            icon={<Pill size={22} />}
            title="No medicines yet"
            action={
              <Btn variant="soft" size="sm" onClick={onAdd}>
                Add your first medicine
              </Btn>
            }
          >
            Add a medicine to set reminder times and keep your instructions visible.
          </EmptyState>
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Remove this medicine?"
        message={
          <>
            <b>{deleting?.name}</b> and its recorded history will be removed from DoseCare. This
            cannot be undone.
          </>
        }
        confirmLabel="Remove medicine"
        onConfirm={() => {
          if (!deleting) return;
          deleteMed(deleting.id);
          toast(`${deleting.name} removed.`);
        }}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
