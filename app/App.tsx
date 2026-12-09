import React, { useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';
import { Logo } from './src/ui';
import { TabBar, Tab } from './src/components/TabBar';
import { DoseModal } from './src/components/DoseModal';
import { MedSheet } from './src/components/MedSheet';
import { Onboarding } from './src/screens/Onboarding';
import { Home } from './src/screens/Home';
import { Schedule } from './src/screens/Schedule';
import { History } from './src/screens/History';
import { Medicines } from './src/screens/Medicines';
import { Profile } from './src/screens/Profile';
import type { Med } from './src/types';

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Root() {
  const { snapshot, connected } = useStore();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('home');
  const [showMeds, setShowMeds] = useState(false);
  const [sheet, setSheet] = useState<Med | 'new' | null>(null);

  const openAdd = () => setSheet('new');
  const openEdit = (med: Med) => setSheet(med);

  let content: React.ReactNode;
  if (!snapshot) {
    content = <Splash live={connected} />;
  } else if (!snapshot.user) {
    content = <Onboarding />;
  } else if (showMeds) {
    content = (
      <Medicines onBack={() => setShowMeds(false)} onAdd={openAdd} onEdit={openEdit} />
    );
  } else {
    content = (
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          {tab === 'home' ? <Home onAdd={openAdd} onManage={() => setShowMeds(true)} /> : null}
          {tab === 'schedule' ? <Schedule onAdd={openAdd} /> : null}
          {tab === 'history' ? <History /> : null}
          {tab === 'profile' ? <Profile onManage={() => setShowMeds(true)} /> : null}
        </View>
        <TabBar tab={tab} onChange={setTab} />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <View style={styles.phone}>
        <View style={[styles.inner, { paddingTop: Platform.OS === 'web' ? 0 : insets.top }]}>
          {content}
        </View>
      </View>
      {snapshot?.user ? <DoseModal /> : null}
      {sheet ? <MedSheet initial={sheet} onClose={() => setSheet(null)} /> : null}
    </View>
  );
}

function Splash({ live }: { live: boolean }) {
  return (
    <View style={styles.splash}>
      <Logo size={66} />
      <Text style={styles.splashTitle}>DoseCare</Text>
      <Text style={styles.splashSub}>Medication reminders made simple</Text>
      <View style={{ height: 18 }} />
      <ActivityIndicator color={C.primary} />
      <Text style={styles.splashHint}>
        {live ? 'Loading your schedule…' : 'Connecting to the realtime server…'}
      </Text>
      {!live ? (
        <Text style={styles.splashNote}>
          If this takes long, make sure the API is running with npm run dev.
        </Text>
      ) : null}
    </View>
  );
}

const web = Platform.OS === 'web';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: web ? '#DCE7E0' : C.bg,
    alignItems: 'center',
  },
  phone: {
    flex: 1,
    width: '100%',
    backgroundColor: C.bg,
    ...(web
      ? {
          maxWidth: 440,
          marginVertical: 16,
          borderRadius: 34,
          borderWidth: 1,
          borderColor: '#C6D5CD',
          overflow: 'hidden' as const,
          shadowColor: '#0F2E2A',
          shadowOpacity: 0.2,
          shadowRadius: 42,
          shadowOffset: { width: 0, height: 18 },
        }
      : {}),
  },
  inner: {
    flex: 1,
    backgroundColor: C.bg,
  },
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 6,
  },
  splashTitle: {
    fontSize: 27,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.7,
    marginTop: 6,
  },
  splashSub: {
    fontSize: 13,
    color: C.inkFaint,
  },
  splashHint: {
    fontSize: 12.5,
    color: C.inkSoft,
    marginTop: 10,
  },
  splashNote: {
    fontSize: 11.5,
    color: C.inkFaint,
    textAlign: 'center',
    maxWidth: 260,
    marginTop: 4,
  },
});
