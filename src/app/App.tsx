import '@/i18n';

import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, View } from 'react-native';

import { LoadingView } from '@/components';
import { RootNavigator } from '@/navigation/RootNavigator';
import { navigationTheme } from '@/navigation/navigationTheme';
import { colors, MAX_APP_WIDTH } from '@/theme';

import { AppProviders } from './AppProviders';
import { useAppBootstrap } from './useAppBootstrap';

function AppContent() {
  const isReady = useAppBootstrap();

  if (!isReady) {
    return <LoadingView />;
  }

  return (
    <View style={styles.page}>
      <View style={styles.column}>
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      </View>
    </View>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}

const styles = StyleSheet.create({
  // On tablets the app is a centred column; on phones the column is the screen.
  page: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
  },
});
