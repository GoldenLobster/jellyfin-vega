import React from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View} from 'react-native';

import {PrimaryButton} from '../components/PrimaryButton';

type SetupScreenProps = {
  initialValues: SetupFormState;
  onSubmit: (values: SetupFormState) => Promise<void>;
  onChangeValues: (values: SetupFormState) => void;
  isSubmitting: boolean;
  errorMessage?: string;
};

export type SetupFormState = {
  serverUrl: string;
};

export const SetupScreen = ({
  initialValues,
  onSubmit,
  onChangeValues,
  isSubmitting,
  errorMessage,
}: SetupScreenProps) => {
  const punctuationTokens: Array<[RegExp, string]> = [
    [/slash/gi, '/'],
    [/backslash/gi, '\\'],
    [/colon/gi, ':'],
    [/semicolon/gi, ';'],
    [/period/gi, '.'],
    [/comma/gi, ','],
    [/hyphen/gi, '-'],
    [/dash/gi, '-'],
    [/underscore/gi, '_'],
    [/apostrophe/gi, "'"],
    [/quote/gi, '"'],
    [/doublequote/gi, '"'],
    [/singlequote/gi, "'"],
    [/ampersand/gi, '&'],
    [/pipe/gi, '|'],
    [/tilde/gi, '~'],
    [/caret/gi, '^'],
    [/backtick/gi, '`'],
    [/grave/gi, '`'],
    [/bang/gi, '!'],
    [/exclamation/gi, '!'],
    [/question/gi, '?'],
    [/at/gi, '@'],
    [/hash/gi, '#'],
    [/number/gi, '#'],
    [/dollar/gi, '$'],
    [/percent/gi, '%'],
    [/asterisk/gi, '*'],
    [/star/gi, '*'],
    [/plus/gi, '+'],
    [/equals/gi, '='],
    [/equal/gi, '='],
    [/less/gi, '<'],
    [/greater/gi, '>'],
    [/leftparen/gi, '('],
    [/rightparen/gi, ')'],
    [/leftbracket/gi, '['],
    [/rightbracket/gi, ']'],
    [/leftbrace/gi, '{'],
    [/rightbrace/gi, '}'],
  ];

  const sanitizeServerAddress = (value: string) => {
    const normalized = punctuationTokens.reduce((currentValue, [pattern, replacement]) => {
      return currentValue.replace(pattern, replacement);
    }, value);

    return normalized.replace(/\s+/g, '');
  };

  const updateValue = (key: keyof SetupFormState, value: string) => {
    onChangeValues({
      ...initialValues,
      [key]: sanitizeServerAddress(value),
    });
  };

  const submit = () => {
    void onSubmit(initialValues);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}>
      <View style={styles.backdrop} />
      <View style={styles.card}>
        <Text style={styles.kicker}>Jellyfin TV Setup</Text>
        <Text style={styles.title}>Connect your server</Text>
        <Text style={styles.body}>
          Enter your Jellyfin server address. The app will open that page in a
          full-screen TV WebView and remember the URL locally.
        </Text>

        {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Server address</Text>
            <TextInput
              value={initialValues.serverUrl}
              onChangeText={serverUrl => updateValue('serverUrl', serverUrl)}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              placeholder="http://192.168.1.20:8096"
              placeholderTextColor="#617081"
              style={styles.input}
              returnKeyType="next"
            />
          </View>

        </View>

        <View style={styles.actions}>
          <PrimaryButton label={isSubmitting ? 'Connecting...' : 'Connect'} onPress={submit} hasTVPreferredFocus />
        </View>
      </View>
    </KeyboardAvoidingView>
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
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 16, 24, 0.92)',
  },
  card: {
    width: '100%',
    maxWidth: 920,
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
    marginBottom: 14,
  },
  body: {
    color: '#b1bcc8',
    fontSize: 19,
    lineHeight: 28,
    maxWidth: 760,
  },
  error: {
    marginTop: 22,
    color: '#ffb6b6',
    backgroundColor: 'rgba(150, 24, 24, 0.28)',
    borderColor: '#aa3232',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 17,
  },
  form: {
    marginTop: 28,
  },
  field: {
    marginBottom: 18,
  },
  label: {
    color: '#dce3ea',
    fontSize: 18,
    fontWeight: '700',
  },
  input: {
    minHeight: 62,
    borderRadius: 18,
    backgroundColor: '#0a1018',
    borderWidth: 1,
    borderColor: '#304357',
    color: '#f5f7fa',
    paddingHorizontal: 18,
    fontSize: 18,
  },
  actions: {
    marginTop: 30,
    alignItems: 'flex-start',
  },
});
