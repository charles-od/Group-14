import { useEffect, useState } from 'react';
import { Clock3, Plus, Trash2 } from 'lucide-react';
import type { FoodRelation, Med } from '../types';
import { useStore } from '../store';
import { DAY_ORDER, DAY_SHORT, foodLabel } from '../utils';
import { Btn, Modal, ModalClose } from '../ui';

const COLORS = ['#147D73', '#3C7DD9', '#C98A21', '#7A5AC2', '#CF5F4B', '#2E8B57'];
const FORMS: Med['form'][] = ['Tablet', 'Capsule', 'Syrup', 'Injection', 'Drops'];
const FOOD: FoodRelation[] = ['before', 'with', 'after', 'none'];
const PRESETS = ['07:00', '08:00', '09:00', '12:00', '13:00', '18:00', '20:00', '21:00'];
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function MedForm({
  open,
  med,
  onClose,
}: {
  open: boolean;
  med?: Med;
  onClose: () => void;
}) {
  const { saveMed, toast } = useStore();
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [form, setForm] = useState<Med['form']>('Tablet');
  const [foodRelation, setFoodRelation] = useState<FoodRelation>('none');
  const [instructions, setInstructions] = useState('');
  const [prescriber, setPrescriber] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName(med?.name ?? '');
    setDosage(med?.dosage ?? '');
    setForm(med?.form ?? 'Tablet');
    setFoodRelation(med?.foodRelation ?? 'none');
    setInstructions(med?.instructions ?? '');
    setPrescriber(med?.prescriber ?? '');
    setColor(med?.color ?? COLORS[0]);
    setTimes(med?.times?.length ? [...med.times] : ['08:00']);
    setDays(med?.days?.length ? [...med.days] : [0, 1, 2, 3, 4, 5, 6]);
    setError('');
    setSaving(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, med?.id]);

  const updateTime = (index: number, value: string) => {
    setTimes((list) => list.map((time, i) => (i === index ? value : time)));
  };

  const addTime = (value?: string) => {
    const next = value ?? PRESETS.find((preset) => !times.includes(preset)) ?? '12:00';
    setTimes((list) => (list.includes(next) ? list : [...list, next]));
  };

  const removeTime = (index: number) => {
    setTimes((list) => (list.length === 1 ? list : list.filter((_, i) => i !== index)));
  };

  const toggleDay = (day: number) => {
    setDays((list) => (list.includes(day) ? list.filter((d) => d !== day) : [...list, day]));
  };

  const submit = () => {
    setError('');
    if (!name.trim()) {
      setError('Enter the medicine name.');
      return;
    }
    const validTimes = [...new Set(times.filter((time) => TIME_RE.test(time)))].sort();
    if (!validTimes.length) {
      setError('Add at least one reminder time.');
      return;
    }
    if (!days.length) {
      setError('Choose at least one day.');
      return;
    }
    setSaving(true);
    saveMed(
      {
        id: med?.id,
        name: name.trim(),
        dosage: dosage.trim() || '1 dose',
        form,
        foodRelation,
        instructions: instructions.trim(),
        prescriber: prescriber.trim(),
        color,
        times: validTimes,
        days,
      },
      (result) => {
        setSaving(false);
        if (result.ok) {
          toast(med ? 'Medicine updated.' : 'Medicine added.');
          onClose();
        } else {
          setError(result.error ?? 'Could not save the medicine.');
        }
      },
    );
  };

  return (
    <Modal open={open} onClose={onClose} label={med ? 'Edit medicine' : 'Add medicine'} wide>
      <div className="modal-head">
        <div>
          <p className="eyebrow">{med ? 'Edit medicine' : 'New medicine'}</p>
          <h2>{med ? med.name : 'Add a medicine'}</h2>
        </div>
        <ModalClose onClick={onClose} />
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="med-name">Medicine name</label>
          <input
            id="med-name"
            className="input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Metformin"
            maxLength={60}
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="med-dosage">Dose</label>
          <input
            id="med-dosage"
            className="input"
            value={dosage}
            onChange={(event) => setDosage(event.target.value)}
            placeholder="e.g. 500 mg"
            maxLength={40}
          />
        </div>
      </div>

      <div className="field">
        <label>Form</label>
        <div className="chips">
          {FORMS.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${form === item ? ' on' : ''}`}
              onClick={() => setForm(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label>Food</label>
        <div className="chips">
          {FOOD.map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${foodRelation === item ? ' on' : ''}`}
              onClick={() => setFoodRelation(item)}
            >
              {foodLabel(item)}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="med-instructions">Instructions</label>
        <textarea
          id="med-instructions"
          className="input"
          value={instructions}
          onChange={(event) => setInstructions(event.target.value)}
          placeholder="Enter the directions exactly as your healthcare professional gave them"
          maxLength={240}
          rows={3}
        />
        <span className="hint">This is what you will see in reminders and dose details.</span>
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="med-prescriber">Prescribed by (optional)</label>
          <input
            id="med-prescriber"
            className="input"
            value={prescriber}
            onChange={(event) => setPrescriber(event.target.value)}
            placeholder="e.g. Dr. Adjei"
            maxLength={60}
          />
        </div>
        <div className="field">
          <label>Colour label</label>
          <div className="swatches">
            {COLORS.map((item) => (
              <button
                key={item}
                type="button"
                className={`swatch${color === item ? ' on' : ''}`}
                style={{ background: item }}
                onClick={() => setColor(item)}
                aria-label={`Colour ${item}`}
                aria-pressed={color === item}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="field">
        <label>Reminder times</label>
        <div className="time-list">
          {times.map((time, index) => (
            <div className="time-row" key={`${index}-${time}`}>
              <Clock3 size={17} />
              <input
                type="time"
                className="input time-input"
                value={time}
                onChange={(event) => updateTime(index, event.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => removeTime(index)}
                disabled={times.length === 1}
                aria-label="Remove time"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
        <div className="preset-row">
          <Btn variant="ghost" size="sm" onClick={() => addTime()}>
            <Plus size={14} />
            Add time
          </Btn>
          {PRESETS.filter((preset) => !times.includes(preset))
            .slice(0, 4)
            .map((preset) => (
              <button
                key={preset}
                type="button"
                className="preset"
                onClick={() => addTime(preset)}
              >
                {preset}
              </button>
            ))}
        </div>
      </div>

      <div className="field">
        <label>Days</label>
        <div className="day-grid">
          {DAY_ORDER.map((day) => (
            <button
              key={day}
              type="button"
              className={`day-chip${days.includes(day) ? ' on' : ''}`}
              onClick={() => toggleDay(day)}
              aria-pressed={days.includes(day)}
            >
              {DAY_SHORT[day]}
            </button>
          ))}
        </div>
        <div className="preset-row">
          <button type="button" className="preset" onClick={() => setDays([0, 1, 2, 3, 4, 5, 6])}>
            Every day
          </button>
          <button type="button" className="preset" onClick={() => setDays([1, 2, 3, 4, 5])}>
            Weekdays
          </button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="form-actions">
        <Btn variant="ghost" onClick={onClose}>
          Cancel
        </Btn>
        <Btn onClick={submit} disabled={saving}>
          {saving ? 'Saving…' : med ? 'Save changes' : 'Add medicine'}
        </Btn>
      </div>
    </Modal>
  );
}
