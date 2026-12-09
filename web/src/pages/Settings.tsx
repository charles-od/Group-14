import { useState } from 'react';
import { Pencil, ShieldCheck, Smartphone, Wifi } from 'lucide-react';
import { API_URL, useStore } from '../store';
import { Btn, ConnectionPill, PageHead, SafetyNote } from '../ui';
import { Avatar } from '../ui';

const AGES = ['18-29', '30-44', '45-59', '60+'];

export function Settings() {
  const { snapshot, connected, setUser, updateSettings, toast } = useStore();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(snapshot?.user?.name ?? '');
  const [ageGroup, setAgeGroup] = useState(snapshot?.user?.ageGroup ?? AGES[0]);
  const [error, setError] = useState('');

  if (!snapshot) return null;
  const { user, settings, devices, stats } = snapshot;

  const startEdit = () => {
    setName(user?.name ?? '');
    setAgeGroup(user?.ageGroup ?? AGES[0]);
    setError('');
    setEditing(true);
  };

  const saveProfile = () => {
    if (!name.trim()) {
      setError('Enter your name.');
      return;
    }
    setUser(name.trim(), ageGroup);
    setEditing(false);
    toast('Profile updated.');
  };

  return (
    <>
      <PageHead
        eyebrow="Your account"
        title="Settings"
        sub="Manage your profile, reminder behaviour, and real-time sync."
        right={<ConnectionPill connected={connected} devices={devices} />}
      />

      <div className="settings-grid">
        <div className="settings-col">
          <div className="card card-pad">
            <div className="card-head-row">
              <h3>Profile</h3>
              {!editing && (
                <Btn variant="ghost" size="sm" onClick={startEdit}>
                  <Pencil size={14} />
                  Edit
                </Btn>
              )}
            </div>

            {!editing ? (
              <div className="profile-row">
                <Avatar name={user?.name ?? 'D'} size={52} />
                <div>
                  <b className="profile-name">{user?.name}</b>
                  <span className="muted text-sm">Age group {user?.ageGroup}</span>
                </div>
              </div>
            ) : (
              <div className="profile-edit">
                <div className="field">
                  <label htmlFor="profile-name">Name</label>
                  <input
                    id="profile-name"
                    className="input"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={40}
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
                <div className="form-actions">
                  <Btn variant="ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </Btn>
                  <Btn onClick={saveProfile}>Save profile</Btn>
                </div>
              </div>
            )}
          </div>

          <div className="card card-pad" style={{ marginTop: 16 }}>
            <div className="card-head-row">
              <h3>Reminder behaviour</h3>
              <span className="muted text-xs">Applies to every medicine</span>
            </div>

            <div className="setting-row">
              <div>
                <b>Snooze length</b>
                <span>How long to wait after you snooze a reminder.</span>
              </div>
              <select
                className="select"
                value={settings.snoozeMinutes}
                onChange={(event) => updateSettings({ snoozeMinutes: Number(event.target.value) })}
                aria-label="Snooze length"
              >
                {[5, 10, 15, 30].map((value) => (
                  <option key={value} value={value}>
                    {value} minutes
                  </option>
                ))}
              </select>
            </div>

            <div className="setting-row">
              <div>
                <b>Follow-up reminder</b>
                <span>Repeat the reminder while a due dose has no outcome.</span>
              </div>
              <select
                className="select"
                value={settings.followUpMinutes}
                onChange={(event) => updateSettings({ followUpMinutes: Number(event.target.value) })}
                aria-label="Follow-up reminder interval"
              >
                {[10, 15, 20, 30].map((value) => (
                  <option key={value} value={value}>
                    Every {value} minutes
                  </option>
                ))}
              </select>
            </div>

            <div className="info-note">
              <b>Doses stay pending until you record an outcome.</b>
              <span>
                A due dose will not be marked missed while it is still today. Confirm Taken, Snoozed,
                or Skipped — and we will follow up at the interval above until you do.
              </span>
            </div>
          </div>

        </div>

        <div className="settings-col">
          <div className="card card-pad">
            <div className="card-head-row">
              <h3>Real-time sync</h3>
              <ConnectionPill connected={connected} devices={devices} />
            </div>
            <div className="sync-top" style={{ marginTop: 4 }}>
              <span className="sync-ic">
                <Wifi size={18} />
              </span>
              <div>
                <b>
                  {devices} device{devices === 1 ? '' : 's'} connected
                </b>
                <span>Dose updates appear instantly on every open device.</span>
              </div>
            </div>
            <div className="server-box">
              <span>
                <Smartphone size={14} />
                Server
              </span>
              <code>{API_URL}</code>
            </div>
            <p className="muted text-xs">
              Open DoseCare in a second tab or on your phone on the same network to see live updates.
            </p>
          </div>

          <div className="card card-pad" style={{ marginTop: 16 }}>
            <div className="card-head-row">
              <h3>Safety</h3>
              <ShieldCheck size={18} />
            </div>
            <ul className="principle-list">
              <li>DoseCare helps you remember and log doses. It does not diagnose, prescribe, or change your doctor’s instructions.</li>
              <li>Always follow the directions from your doctor or pharmacist.</li>
              <li>If you are unsure about a dose — including whether you already took it — ask a healthcare professional.</li>
            </ul>
            <SafetyNote>
              DoseCare is not a medical device and does not replace professional advice.
            </SafetyNote>
          </div>

          <div className="card card-pad" style={{ marginTop: 16 }}>
            <div className="card-head-row">
              <h3>Your record so far</h3>
            </div>
            <div className="mini-stats four">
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
              <div>
                <b>{stats.weekSkipped}</b>
                <span>Skipped</span>
              </div>
            </div>
            <p className="muted text-xs" style={{ marginBottom: 0 }}>
              Across the last seven days. Late doses are included in “Taken”.
            </p>
          </div>
        </div>
      </div>

    </>
  );
}
