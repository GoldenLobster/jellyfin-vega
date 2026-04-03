import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

import {PrimaryButton} from '../components/PrimaryButton';
import {StoredSession} from '../types';

type SettingsScreenProps = {
  session: StoredSession;
  onBack: () => void;
  onChangeServer: () => void;
  onLogOut: () => Promise<void>;
  isSubmitting: boolean;
  actionError?: string;
};

export const SettingsScreen = ({
  session,
  onBack,
  onChangeServer,
  onLogOut,
  isSubmitting,
  actionError,
}: SettingsScreenProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>Playback Settings</Text>
        <Text style={styles.title}>Server management</Text>

        <View style={styles.infoGrid}>
          <InfoRow label="Server" value={session.serverName ?? 'Jellyfin'} />
          <InfoRow label="Address" value={session.serverUrl} />
          <InfoRow label="User" value={session.userName ?? 'Web session'} />
        </View>

        {actionError ? <Text style={styles.error}>{actionError}</Text> : null}

        <View style={styles.actions}>
          <PrimaryButton label="Resume browsing" onPress={onBack} hasTVPreferredFocus />
          <PrimaryButton label="Change server" onPress={onChangeServer} style={styles.secondaryButton} />
          <PrimaryButton label={isSubmitting ? 'Logging out...' : 'Log out'} onPress={() => void onLogOut()} style={styles.destructiveButton} />
        </View>
      </View>
    </View>
  );
};

const InfoRow = ({label, value}: {label: string; value: string}) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1018',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  card: {
    width: '100%',
    maxWidth: 960,
    borderRadius: 32,
    backgroundColor: '#101b28',
    borderWidth: 1,
    borderColor: '#26384a',
    paddingVertical: 40,
    paddingHorizontal: 42,
  },
  kicker: {
    color: '#f6c945',
    fontSize: 18,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  title: {
    color: '#f5f7fa',
    fontSize: 42,
    fontWeight: '800',
    marginBottom: 24,
  },
  infoGrid: {
  },
  infoRow: {
    backgroundColor: '#0a1018',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#304357',
  },
  infoLabel: {
    color: '#90a0b3',
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  infoValue: {
    color: '#f5f7fa',
    fontSize: 19,
    lineHeight: 27,
  },
  error: {
    marginTop: 18,
    color: '#ffb6b6',
    backgroundColor: 'rgba(150, 24, 24, 0.28)',
    borderColor: '#aa3232',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 17,
  },
  actions: {
    marginTop: 30,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  secondaryButton: {
    marginRight: 16,
    backgroundColor: '#142131',
  },
  destructiveButton: {
    marginRight: 16,
    backgroundColor: '#3a1d25',
    borderColor: '#7d2f3d',
  },
});
