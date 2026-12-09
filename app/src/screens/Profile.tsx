import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';
import { API_URL, useStore } from '../store';
import {
  Avatar,
  Btn,
  Card,
  Chip,
  ConnectionPill,
  Field,
  Icon,
  Screen,
  ScreenHeader,
} from '../ui';

const AGE_GROUPS = ['18-29', '30-44', '45-59', '60+'];

export function Profile({ onManage }: { onManage: () => void }) {
  const { snapshot, connected, actions } = useStore();
  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [ageDraft, setAgeDraft] = useState('30-44');

  const user = snapshot?.user;
  if (!snapshot || !user) return null;

  const dosesPerDay = snapshot.meds.reduce((total, med) => total + med.times.length, 0);

  const startEdit = () => {
    setNameDraft(user.name);
    setAgeDraft(user.ageGroup);
    setEditing(true);
  };

  const saveProfile = () => {
    const name = nameDraft.trim();
    if (!name) return;
    actions.setUser(name, ageDraft);
    setEditing(false);
  };

  return (
    <Screen>
      <ScreenHeader title="Profile" subtitle="Your account and sync settings" />

      <Card style={{ gap: 14 }}>
        <View style={styles.profileRow}>
          <Avatar name={user.name} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user.name}</Text>
            <Text style={styles.sub}>Age group {user.ageGroup}</Text>
          </View>
          <ConnectionPill live={connected} />
        </View>

        {editing ? (
          <View style={{ gap: 12 }}>
            <Field label="Name" value={nameDraft} onChangeText={setNameDraft} autoCapitalize="words" />
            <View style={{ gap: 8 }}>
              <Text style={styles.label}>Age group</Text>
              <View style={styles.chipRow}>
                {AGE_GROUPS.map((group) => (
                  <Chip
                    key={group}
                    label={group}
                    selected={ageDraft === group}
                    onPress={() => setAgeDraft(group)}
                  />
                ))}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Btn label="Cancel" variant="ghost" onPress={() => setEditing(false)} style={{ flex: 1 }} />
              <Btn
                label="Save"
                onPress={saveProfile}
                disabled={!nameDraft.trim()}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <Btn label="Edit profile" variant="soft" icon="pencil" small onPress={startEdit} />
        )}
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={styles.cardHead}>
          <View style={[styles.badge, { backgroundColor: C.mint }]}>
            <Icon name="sync" size={18} color={C.primaryDark} />
          </View>
          <Text style={styles.cardTitle}>Real-time sync</Text>
          <View style={{ flex: 1 }} />
          <ConnectionPill live={connected} />
        </View>
        <Text style={styles.cardText}>
          Open DoseCare in another tab or on a phone using the same Wi-Fi. Marking a dose updates
          every screen instantly, and reminders arrive on all connected devices.
        </Text>
        <View style={styles.rowBetween}>
          <Text style={styles.rowLabel}>Devices online</Text>
          <Text style={styles.rowValue}>{snapshot.devices}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.rowLabel}>Server</Text>
          <Text style={styles.rowValue} numberOfLines={1}>
            {API_URL.replace('http://', '')}
          </Text>
        </View>
      </Card>

      <Card style={{ gap: 12 }}>
        <View style={styles.cardHead}>
          <View style={[styles.badge, { backgroundColor: C.blueSoft }]}>
            <Icon name="medkit-outline" size={18} color={C.blue} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Medicine plan</Text>
            <Text style={styles.cardText}>
              {snapshot.meds.length} medicines · {dosesPerDay} doses per day
            </Text>
          </View>
          <Btn label="Manage" variant="soft" small onPress={onManage} />
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <Text style={styles.cardTitle}>About DoseCare</Text>
        <Text style={styles.cardText}>
          DoseCare helps you record your medication schedule, receive reminders and review your
          dose history. It does not diagnose conditions, prescribe medication or replace a
          doctor's instructions.
        </Text>
        <Text style={styles.version}>Version 1.0 · React Native + Node.js real-time API</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  name: {
    fontSize: 19,
    fontWeight: '800',
    color: C.ink,
    letterSpacing: -0.3,
  },
  sub: {
    fontSize: 12.5,
    color: C.inkFaint,
    marginTop: 2,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: C.inkSoft,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  badge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: C.ink,
  },
  cardText: {
    fontSize: 12.5,
    lineHeight: 18,
    color: C.inkFaint,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  rowLabel: {
    fontSize: 12.5,
    color: C.inkSoft,
    fontWeight: '600',
  },
  rowValue: {
    fontSize: 12.5,
    color: C.ink,
    fontWeight: '700',
    maxWidth: '65%',
  },
  version: {
    fontSize: 11,
    color: C.inkFaint,
    marginTop: 2,
  },
});
