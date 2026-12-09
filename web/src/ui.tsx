import {
  useEffect,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { Pill, ShieldCheck, X } from 'lucide-react';

export function Btn({
  variant = 'primary',
  size,
  block,
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'soft' | 'ghost' | 'danger' | 'light' | 'darkGhost';
  size?: 'sm' | 'lg';
  block?: boolean;
}) {
  const classes = [
    'btn',
    `btn-${variant}`,
    size ? `btn-${size}` : '',
    block ? 'btn-block' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}

export function StatusChip({ tone, children }: { tone: string; children: ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export function Ring({
  value,
  size = 108,
  stroke = 10,
  tone = 'var(--primary)',
  track = '#E4EDE7',
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  tone?: string;
  track?: string;
  children?: ReactNode;
}) {
  const safe = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="ring-wrap" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (safe / 100) * circumference}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dashoffset .5s ease' }}
        />
      </svg>
      <div className="ring-center">{children}</div>
    </div>
  );
}

export function Modal({
  open,
  onClose,
  children,
  label,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  label: string;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className={`modal${wide ? ' modal-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalClose({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="modal-x" onClick={onClick} aria-label="Close">
      <X size={18} />
    </button>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  tone = 'danger',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} label={title}>
      <div className="modal-head">
        <h2>{title}</h2>
        <ModalClose onClick={onClose} />
      </div>
      <div className="muted text-sm" style={{ lineHeight: 1.55 }}>
        {message}
      </div>
      <div className="action-grid" style={{ marginTop: 20 }}>
        <Btn
          variant={tone === 'danger' ? 'danger' : 'primary'}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Btn>
        <Btn variant="ghost" onClick={onClose}>
          Cancel
        </Btn>
      </div>
    </Modal>
  );
}

export function SafetyNote({ children }: { children?: ReactNode }) {
  return (
    <div className="safety">
      <ShieldCheck size={17} />
      <span>
        {children ??
          'DoseCare only reminds you and records what you enter. It does not give medical advice. If you are unsure about a dose, follow the directions from your doctor or pharmacist.'}
      </span>
    </div>
  );
}

export function ConnectionPill({ connected, devices }: { connected: boolean; devices: number }) {
  return (
    <span className={`live${connected ? '' : ' off'}`} title={connected ? 'Connected to the DoseCare server' : 'Trying to reconnect'}>
      <span className="live-dot" />
      {connected ? `Live${devices > 0 ? ` · ${devices} device${devices === 1 ? '' : 's'}` : ''}` : 'Reconnecting…'}
    </span>
  );
}

export function Avatar({ name, size = 38 }: { name: string; size?: number }) {
  const initial = name.trim().charAt(0).toUpperCase() || 'D';
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
      {initial}
    </span>
  );
}

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <div className={`logo${compact ? ' logo-compact' : ''}`}>
      <span className="brand-mark">
        <Pill size={22} strokeWidth={2.4} />
      </span>
      {!compact && (
        <span className="logo-text">
          <b>DoseCare</b>
          <small>Medication reminders</small>
        </span>
      )}
    </div>
  );
}

export function PageHead({
  eyebrow,
  title,
  sub,
  right,
}: {
  eyebrow?: string;
  title: ReactNode;
  sub?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {right && <div className="page-head-right">{right}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  children,
  action,
}: {
  icon?: ReactNode;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      {icon && <span className="empty-icon">{icon}</span>}
      <b>{title}</b>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
