import React, {useRef, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import WebView from '@amazon-devices/webview';

import {PrimaryButton} from '../components/PrimaryButton';
import {StoredSession} from '../types';

type JellyfinWebScreenProps = {
  session: StoredSession;
  injectedJavaScript?: string;
  onOpenSettings: () => void;
};

export const JellyfinWebScreen = ({session, injectedJavaScript, onOpenSettings}: JellyfinWebScreenProps) => {
  const webRef = useRef<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const injectScript = () => {
    if (!injectedJavaScript || !webRef.current) {
      return;
    }

    webRef.current.injectJavaScript(injectedJavaScript);
  };

  const handleRetry = () => {
    setErrorMessage(null);
  };

  if (errorMessage) {
    return (
      <View style={styles.errorContainer}>
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Jellyfin browser launch failed</Text>
          <Text style={styles.errorBody}>{errorMessage}</Text>
          <View style={styles.errorActions}>
            <PrimaryButton label="Retry" onPress={handleRetry} hasTVPreferredFocus />
            <PrimaryButton label="Settings" onPress={onOpenSettings} style={styles.secondaryButton} />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        ref={webRef}
        source={{uri: session.serverUrl}}
        hasTVPreferredFocus
        javaScriptEnabled
        domStorageEnabled
        allowSystemKeyEvents
        mixedContentMode="always"
        mediaPlaybackRequiresUserAction={false}
        thirdPartyCookiesEnabled
        allowsDefaultMediaControl
        onLoad={() => {
          injectScript();
        }}
        onError={event => {
          setErrorMessage(event.nativeEvent.description || 'Failed to load Jellyfin in WebView.');
        }}
        onHttpError={event => {
          setErrorMessage(
            `HTTP ${event.nativeEvent.statusCode}: ${event.nativeEvent.description || 'Unable to load Jellyfin.'}`,
          );
        }}
        onMessage={event => {
          if (event.nativeEvent.data === '{"type":"back"}') {
            onOpenSettings();
          }
        }}
        style={styles.webView}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a1018',
  },
  webView: {
    flex: 1,
    backgroundColor: '#0a1018',
  },
  secondaryButton: {
    backgroundColor: '#142131',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#0a1018',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorCard: {
    width: '100%',
    maxWidth: 900,
    backgroundColor: '#101b28',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#26384a',
    paddingVertical: 38,
    paddingHorizontal: 40,
  },
  errorTitle: {
    color: '#f5f7fa',
    fontSize: 38,
    fontWeight: '800',
    marginBottom: 14,
  },
  errorBody: {
    color: '#b1bcc8',
    fontSize: 18,
    lineHeight: 27,
  },
  errorActions: {
    marginTop: 30,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
