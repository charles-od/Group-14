import {
  CalendarDays,
  History as HistoryIcon,
  Home,
  Pill,
  Settings as SettingsIcon,
} from 'lucide-react';
import type { Page, Snapshot } from '../types';
import { Avatar, ConnectionPill, Logo } from '../ui';

const NAV = [
  { id: 'today', label: 'Today', icon: Home },
  { id: 'schedule', label: 'Schedule', icon: CalendarDays },
  { id: 'medicines', label: 'Medicines', icon: Pill },
  { id: 'history', label: 'History', icon: HistoryIcon },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
] as const;

export function Sidebar({
  page,
  onNav,
  user,
  connected,
  devices,
}: {
  page: Page;
  onNav: (page: Page) => void;
  user: Snapshot['user'];
  connected: boolean;
  devices: number;
}) {
  return (
    <aside className="sidebar">
      <Logo />
      <nav className="nav" aria-label="Main navigation">
        {NAV.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item${page === item.id ? ' active' : ''}`}
              onClick={() => onNav(item.id)}
              aria-current={page === item.id ? 'page' : undefined}
            >
              <Icon size={19} strokeWidth={2.1} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="sidebar-foot">
        <ConnectionPill connected={connected} devices={devices} />
        <button type="button" className="user-chip" onClick={() => onNav('settings')}>
          <Avatar name={user?.name ?? 'D'} />
          <span>
            <b>{user?.name ?? 'Your profile'}</b>
            <small>{user ? `${user.ageGroup} · Your plan` : 'Set up your plan'}</small>
          </span>
        </button>
        <p className="sidebar-note">Reminder and log only — not medical advice.</p>
      </div>
    </aside>
  );
}

export function MobileTopBar({
  user,
  connected,
  devices,
  onProfile,
}: {
  user: Snapshot['user'];
  connected: boolean;
  devices: number;
  onProfile: () => void;
}) {
  return (
    <header className="mobile-top">
      <Logo compact />
      <span className="mobile-brand-name">DoseCare</span>
      <div className="mobile-top-right">
        <ConnectionPill connected={connected} devices={devices} />
        <button type="button" className="avatar-btn" onClick={onProfile} aria-label="Open profile">
          <Avatar name={user?.name ?? 'D'} size={34} />
        </button>
      </div>
    </header>
  );
}

export function MobileNav({ page, onNav }: { page: Page; onNav: (page: Page) => void }) {
  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            className={`bottom-nav-item${page === item.id ? ' active' : ''}`}
            onClick={() => onNav(item.id)}
            aria-current={page === item.id ? 'page' : undefined}
          >
            <Icon size={20} strokeWidth={2.1} />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
