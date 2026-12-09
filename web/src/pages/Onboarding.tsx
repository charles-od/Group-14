import { useState } from 'react';
import { AlarmClock, ArrowRight, History as HistoryIcon, NotebookPen } from 'lucide-react';
import { useStore } from '../store';
import { Btn, ConnectionPill, Logo, SafetyNote } from '../ui';

const AGES = ['18-29', '30-44', '45-59', '60+'];

export function Onboarding() {
  const { setUser, connected, snapshot } = useStore();
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState(AGES[0]);
  const [error, setError] = useState('');

  const submit = () => {
    if (!name.trim()) {
      setError('Enter your name so DoseCare can greet you.');
      return;
    }
    setError('');
    setUser(name.trim(), ageGroup);
  };

  return (
    <div className="onboard">
      <section className="onboard-left">
        <Logo />
        <div className="onboard-hero">
          <p className="onboard-kicker">Medication reminders, made calm</p>
          <h1>Never miss a dose again.</h1>
          <p className="onboard-sub">
            Set your schedule, get reminders that follow up, and keep a clear record of every dose —
            at home, at work, or on the go.
          </p>
          <ul className="onboard-points">
            <li>
              <span className="point-icon">
                <AlarmClock size={19} />
              </span>
              <div>
                <b>Reminders that follow up</b>
                <span>If you miss an alert, DoseCare reminds you again until you record an outcome.</span>
              </div>
            </li>
            <li>
              <span className="point-icon">
                <NotebookPen size={19} />
              </span>
              <div>
                <b>Your instructions, always visible</b>
                <span>Keep the directions you were given and check them at a glance.</span>
              </div>
            </li>
            <li>
              <span className="point-icon">
                <HistoryIcon size={19} />
              </span>
              <div>
                <b>A clear dose history</b>
                <span>See what was taken, skipped, or missed — and when.</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="mock-reminder" aria-hidden="true">
          <div className="mock-top">
            <span className="mock-bell">
              <AlarmClock size={16} />
            </span>
            <span>Medication reminder</span>
            <span className="mock-live">8:00 AM</span>
          </div>
          <b>Your medicine</b>
          <span>Your dose · Your instructions</span>
          <div className="mock-actions">
            <span className="mock-primary">I took it</span>
            <span className="mock-ghost">Snooze 10 min</span>
          </div>
        </div>
      </section>

      <section className="onboard-right">
        <div className="onboard-card">
          <div className="onboard-card-head">
            <div>
              <p className="eyebrow">Welcome</p>
              <h2>Create your plan</h2>
            </div>
            <ConnectionPill connected={connected} devices={snapshot?.devices ?? 0} />
          </div>
          <p className="muted text-sm">Start with an empty plan and add only your own medicines. Nothing here is medical advice.</p>

          <div className="field" style={{ marginTop: 22 }}>
            <label htmlFor="onboard-name">Your name</label>
            <input
              id="onboard-name"
              className="input"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Ama"
              maxLength={40}
              autoFocus
              onKeyDown={(event) => {
                if (event.key === 'Enter') submit();
              }}
            />
          </div>

          <div className="field">
            <label>Age group</label>
            <div className="chips">
              {AGES.map((age) => (
                <button
                  key={age}
                  type="button"
                  className={`chip${ageGroup === age ? ' on' : ''}`}
                  onClick={() => setAgeGroup(age)}
                >
                  {age}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="error">{error}</p>}

          <Btn block size="lg" onClick={submit}>
            Create my schedule
            <ArrowRight size={17} />
          </Btn>
          <p className="onboard-hint">You can add, edit, or remove medicines at any time.</p>
          <SafetyNote />
        </div>
      </section>
    </div>
  );
}
