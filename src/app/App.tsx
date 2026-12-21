import '@/i18n';

import { NavigationContainer } from '@react-navigation/native';

import { LoadingView } from '@/components';
import { RootNavigator } from '@/navigation/RootNavigator';
import { navigationTheme } from '@/navigation/navigationTheme';

import { AppProviders } from './AppProviders';
import { useAppBootstrap } from './useAppBootstrap';

function AppContent() {
  const isReady = useAppBootstrap();

  if (!isReady) {
    return <LoadingView />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProviders>
      <AppContent />
    </AppProviders>
  );
}
