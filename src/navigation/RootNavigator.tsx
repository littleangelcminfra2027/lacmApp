import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { LoginScreen, RoleSelectScreen } from '@/features/auth';
import { LanguageScreen, LanguageSheetScreen } from '@/features/language';
import { OnboardingScreen, WelcomeScreen } from '@/features/onboarding';
import { WorkerProfileScreen, WorkerSignupScreen } from '@/features/workers';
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
 *   worker, no profile  -> worker signup form
 *   signed in with role -> main tabs
 * Returning users who already saw the intro start at Login.
 *
 * A screen name must not appear in two of these sets, or the user stays on it
 * when the session changes. That is why changing role later uses SwitchRole.
 */
export function RootNavigator() {
  const user = useSessionStore(state => state.user);
  const role = useSessionStore(state => state.role);
  const workerProfileComplete = useSessionStore(state => state.workerProfileComplete);
  const needsWorkerSignup = role === 'worker' && !workerProfileComplete;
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
        <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      ) : needsWorkerSignup ? (
        <Stack.Screen name="WorkerSignup" component={WorkerSignupScreen} />
      ) : (
        <Stack.Group>
          <Stack.Screen name="Main" component={MainTabNavigator} />
          <Stack.Screen name="Language" component={LanguageScreen} />
          <Stack.Screen name="SwitchRole" component={RoleSelectScreen} />
          <Stack.Screen name="WorkerProfile" component={WorkerProfileScreen} />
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
