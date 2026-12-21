import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen, RoleSelectScreen } from '@/features/auth';
import { LanguageScreen, LanguageSheetScreen } from '@/features/language';
import { OnboardingScreen, WelcomeScreen } from '@/features/onboarding';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';

import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Which screens exist depends on the session, so signed-out users can't reach
 * Home and signed-in users can't go back to Login:
 *   signed out          -> welcome, language, intro slides, login
 *   signed in, no role  -> role selection
 *   signed in with role -> main tabs
 * Returning users who already saw the intro start at Login.
 */
export function RootNavigator() {
  const user = useSessionStore(state => state.user);
  const role = useSessionStore(state => state.role);
  const hasCompletedOnboarding = usePreferencesStore(
    state => state.hasCompletedOnboarding,
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        statusBarStyle: 'light',
      }}
    >
      {!user ? (
        hasCompletedOnboarding ? (
          <Stack.Group>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Language" component={LanguageScreen} />
            <Stack.Screen
              name="Onboarding"
              component={OnboardingScreen}
              options={{ statusBarStyle: 'dark' }}
            />
            <Stack.Screen name="Login" component={LoginScreen} />
          </Stack.Group>
        )
      ) : !role ? (
        <Stack.Screen
          name="RoleSelect"
          component={RoleSelectScreen}
          initialParams={{ mode: 'signup' }}
        />
      ) : (
        <Stack.Group>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="Language" component={LanguageScreen} />
          <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
        </Stack.Group>
      )}
      <Stack.Screen
        name="LanguageSheet"
        component={LanguageSheetScreen}
        options={{ presentation: 'transparentModal', animation: 'fade' }}
      />
    </Stack.Navigator>
  );
}
