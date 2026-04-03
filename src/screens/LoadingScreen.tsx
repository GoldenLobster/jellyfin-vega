import React from 'react';
import {ActivityIndicator, StyleSheet, Text, View} from 'react-native';

type LoadingScreenProps = {
  message: string;
  detail?: string;
};

export const LoadingScreen = ({message, detail}: LoadingScreenProps) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <ActivityIndicator color="#f6c945" size="large" />
        <Text style={styles.title}>{message}</Text>
        {detail ? <Text style={styles.detail}>{detail}</Text> : null}
      </View>
    </View>
  );
};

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
    maxWidth: 760,
    paddingVertical: 40,
    paddingHorizontal: 36,
    borderRadius: 28,
    backgroundColor: '#101b28',
    borderWidth: 1,
    borderColor: '#26384a',
    alignItems: 'center',
  },
  title: {
    color: '#f5f7fa',
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
  },
  detail: {
    color: '#aeb9c6',
    fontSize: 18,
    textAlign: 'center',
    lineHeight: 26,
  },
});
