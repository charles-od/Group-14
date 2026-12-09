import { CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';

export function Toasts() {
  const { toasts } = useStore();
  return (
    <div className="toasts" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          <CheckCircle2 size={16} />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
