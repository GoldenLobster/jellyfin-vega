import React, {useEffect, useState} from 'react';
import {SafeAreaView, StatusBar, StyleSheet, View} from 'react-native';

import {LoadingScreen} from './screens/LoadingScreen';
import {SetupFormState, SetupScreen} from './screens/SetupScreen';
import {SettingsScreen} from './screens/SettingsScreen';
import {JellyfinWebScreen} from './screens/JellyfinWebScreen';
import {clearStoredSession, loadStoredSession, saveStoredSession} from './lib/sessionStorage';
import {normalizeServerUrl} from './lib/jellyfinApi';
import {buildJellyfinCredentials, buildWebViewInjectedScript} from './lib/webviewBridge';
import {StoredSession} from './types';

type Screen = 'boot' | 'setup' | 'web' | 'settings';

const emptySetupValues: SetupFormState = {
  serverUrl: '',
};

export const App = () => {
  const [screen, setScreen] = useState<Screen>('boot');
  const [session, setSession] = useState<StoredSession | null>(null);
  const [setupValues, setSetupValues] = useState<SetupFormState>(emptySetupValues);
  const [setupError, setSetupError] = useState<string | undefined>();
  const [settingsError, setSettingsError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const storedSession = await loadStoredSession();

        if (!storedSession) {
          if (!cancelled) {
            setScreen('setup');
          }

          return;
        }

        if (!cancelled) {
          setSession(storedSession);
          setSetupValues({
            serverUrl: storedSession.serverUrl,
          });
          setScreen('web');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to restore the saved server.';

        await clearStoredSession();

        if (!cancelled) {
          setSession(null);
          setSetupError(message);
          setSetupValues(prev => prev);
          setScreen('setup');
        }
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  const submitSetup = async (values: SetupFormState) => {
    setIsSubmitting(true);
    setSetupError(undefined);

    try {
      const normalizedServerUrl = normalizeServerUrl(values.serverUrl);
      const nextSession: StoredSession = {
        serverUrl: normalizedServerUrl,
      };

      await saveStoredSession(nextSession);

      setSession(nextSession);
      setSetupValues({
        serverUrl: nextSession.serverUrl,
      });
      setScreen('web');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not connect to Jellyfin.';
      setSetupError(message);
      setScreen('setup');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openSettings = () => {
    setSettingsError(undefined);
    setScreen('settings');
  };

  const closeSettings = () => {
    setSettingsError(undefined);
    setScreen('web');
  };

  const switchServer = () => {
    setSetupError(undefined);
    setSettingsError(undefined);
    setSetupValues({
      serverUrl: session?.serverUrl ?? setupValues.serverUrl,
    });
    setScreen('setup');
  };

  const logOut = async () => {
    setIsSubmitting(true);
    setSettingsError(undefined);

    try {
      const serverUrl = session?.serverUrl ?? setupValues.serverUrl;
      await clearStoredSession();
      setSession(null);
      setSetupValues({
        serverUrl,
      });
      setScreen('setup');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not clear the saved session.';
      setSettingsError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (screen === 'boot') {
    return <LoadingScreen message="Checking saved Jellyfin session" detail="Loading your TV wrapper." />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />
      <View style={styles.shell}>
        {screen === 'setup' ? (
          <SetupScreen
            initialValues={setupValues}
            onSubmit={submitSetup}
            onChangeValues={setSetupValues}
            isSubmitting={isSubmitting}
            errorMessage={setupError}
          />
        ) : null}

        {screen === 'web' && session ? (
          <JellyfinWebScreen
            session={session}
            injectedJavaScript={buildWebViewInjectedScript(buildJellyfinCredentials(session))}
            onOpenSettings={openSettings}
          />
        ) : null}

        {screen === 'settings' && session ? (
          <SettingsScreen
            session={session}
            onBack={closeSettings}
            onChangeServer={switchServer}
            onLogOut={logOut}
            isSubmitting={isSubmitting}
            actionError={settingsError}
          />
        ) : null}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a1018',
  },
  shell: {
    flex: 1,
    backgroundColor: '#0a1018',
  },
});
