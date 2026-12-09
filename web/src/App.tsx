import { useCallback, useEffect, useState } from 'react';
import type { Dose, Med, Page } from './types';
import { API_URL, StoreProvider, useStore } from './store';
import { Logo } from './ui';
import { MobileNav, MobileTopBar, Sidebar } from './components/Layout';
import { DoseModal } from './components/DoseModal';
import { MedForm } from './components/MedForm';
import { Toasts } from './components/Toasts';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { Schedule } from './pages/Schedule';
import { Medicines } from './pages/Medicines';
import { MedicineDetails } from './pages/MedicineDetails';
import { HistoryPage } from './pages/History';
import { Settings } from './pages/Settings';

function BootScreen({ connected }: { connected: boolean }) {
  return (
    <div className="boot">
      <Logo />
      <div className="boot-card">
        <span className="spinner" />
        <b>{connected ? 'Loading your medication plan…' : 'Connecting to DoseCare…'}</b>
        <p>
          If this takes long, make sure the API is running with <code>npm run dev</code>.
        </p>
        <p className="muted text-xs">API: {API_URL}</p>
      </div>
    </div>
  );
}

function Shell() {
  const { snapshot, connected, dueQueue, dismissDue } = useStore();
  const [page, setPage] = useState<Page>('today');
  const [medId, setMedId] = useState<string | null>(null);
  const [activeDose, setActiveDose] = useState<Dose | null>(null);
  const [medForm, setMedForm] = useState<{ open: boolean; med?: Med }>({ open: false });

  const nav = useCallback((target: Page) => {
    setPage(target);
    setMedId(null);
    setActiveDose(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openMed = useCallback((id: string) => {
    setPage('medicines');
    setMedId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const allDoses = snapshot?.days.flatMap((day) => day.doses) ?? [];

  useEffect(() => {
    if (!snapshot) return;
    for (const queued of dueQueue) {
      const live = allDoses.find((dose) => dose.key === queued.key);
      if (live && live.status !== 'due') dismissDue(queued.key);
    }
  }, [snapshot, dueQueue, allDoses, dismissDue]);

  if (!snapshot) return <BootScreen connected={connected} />;

  if (!snapshot.user) {
    return (
      <>
        <Onboarding />
        <Toasts />
      </>
    );
  }

  const queued = dueQueue[0] ?? null;
  const liveQueued = queued ? allDoses.find((dose) => dose.key === queued.key) ?? queued : null;
  const liveActive = activeDose ? allDoses.find((dose) => dose.key === activeDose.key) ?? activeDose : null;
  const modalDose = liveQueued ?? liveActive;

  const openDose = (dose: Dose) => {
    setActiveDose(dose);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className="shell">
      <Sidebar
        page={page}
        onNav={nav}
        user={snapshot.user}
        connected={connected}
        devices={snapshot.devices}
      />

      <main className="main">
        <MobileTopBar
          user={snapshot.user}
          connected={connected}
          devices={snapshot.devices}
          onProfile={() => nav('settings')}
        />

        <div className="page">
          {page === 'today' && (
            <Dashboard
              onOpenDose={openDose}
              onOpenMed={openMed}
              onAddMed={() => setMedForm({ open: true })}
            />
          )}
          {page === 'schedule' && (
            <Schedule
              onOpenDose={openDose}
              onOpenMed={openMed}
              onAddMed={() => setMedForm({ open: true })}
            />
          )}
          {page === 'medicines' &&
            (medId ? (
              <MedicineDetails
                medId={medId}
                onBack={() => setMedId(null)}
                onEdit={(med) => setMedForm({ open: true, med })}
                onOpenDose={openDose}
              />
            ) : (
              <Medicines
                onAdd={() => setMedForm({ open: true })}
                onEdit={(med) => setMedForm({ open: true, med })}
                onOpen={setMedId}
              />
            ))}
          {page === 'history' && <HistoryPage onOpenDose={openDose} />}
          {page === 'settings' && <Settings />}
        </div>
      </main>

      <MobileNav page={page} onNav={nav} />

      <DoseModal
        dose={modalDose}
        reminder={!!liveQueued}
        onClose={() => {
          if (queued) dismissDue(queued.key);
          else setActiveDose(null);
        }}
      />

      <MedForm
        open={medForm.open}
        med={medForm.med}
        onClose={() => setMedForm({ open: false })}
      />

      <Toasts />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
