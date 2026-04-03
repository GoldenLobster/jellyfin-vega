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
  const [isLoaded, setIsLoaded] = useState(false);

  const injectScript = () => {
    if (!injectedJavaScript || !webRef.current) {
      return;
    }

    webRef.current.injectJavaScript(injectedJavaScript);
  };

  const handleRetry = () => {
    setIsLoaded(false);
    setErrorMessage(null);
  };

  const subtitle = isLoaded ? session.serverUrl : 'Loading Jellyfin Web...';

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
      <View style={styles.toolbar}>
        <View style={styles.toolbarTextBlock}>
          <Text style={styles.toolbarTitle}>{session.serverName ?? 'Jellyfin'}</Text>
          <Text style={styles.toolbarSubtitle}>{subtitle}</Text>
        </View>
        <View style={styles.toolbarActions}>
          <PrimaryButton label="Settings" onPress={onOpenSettings} hasTVPreferredFocus />
          <PrimaryButton label="Reload" onPress={handleRetry} style={styles.secondaryButton} />
        </View>
      </View>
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
          setIsLoaded(true);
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
  toolbar: {
    minHeight: 92,
    paddingHorizontal: 36,
    paddingVertical: 16,
    backgroundColor: '#0d1622',
    borderBottomWidth: 1,
    borderBottomColor: '#223243',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolbarTextBlock: {
    flex: 1,
  },
  toolbarTitle: {
    color: '#f5f7fa',
    fontSize: 22,
    fontWeight: '800',
  },
  toolbarSubtitle: {
    color: '#a3b0be',
    fontSize: 15,
  },
  toolbarActions: {
    flexDirection: 'row',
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
