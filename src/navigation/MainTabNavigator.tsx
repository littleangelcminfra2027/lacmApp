import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';

import { CompanyDashboardScreen, PostRequirementScreen } from '@/features/companyAccount';
import { HomeScreen } from '@/features/home';
import { PostJobScreen } from '@/features/jobs';
import { ProfileScreen } from '@/features/profile';
import { SearchScreen } from '@/features/search';
import { MySitesScreen } from '@/features/sites';
import { useSessionStore } from '@/store/sessionStore';

import { MainTabBar } from './components/MainTabBar';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderTabBar = (props: BottomTabBarProps) => <MainTabBar {...props} />;

/**
 * The same five tabs for everyone. A company, and its officers, get the
 * dashboard (design 46) on the first tab and post requirements (47) from the
 * middle button.
 */
export function MainTabNavigator() {
  const { t } = useTranslation();
  const isCompany = useSessionStore(
    state => state.role === 'company' || state.role === 'company_officer',
  );

  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      {isCompany ? (
        <Tab.Screen
          name="Home"
          component={CompanyDashboardScreen}
          options={{ title: t('tabs.dashboard') }}
        />
      ) : (
        <Tab.Screen name="Home" component={HomeScreen} />
      )}
      <Tab.Screen name="Search" component={SearchScreen} />
      {isCompany ? (
        <Tab.Screen
          name="PostJob"
          component={PostRequirementScreen}
          options={{ title: t('tabs.postNeed') }}
        />
      ) : (
        <Tab.Screen name="PostJob" component={PostJobScreen} />
      )}
      <Tab.Screen name="Sites" component={MySitesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
