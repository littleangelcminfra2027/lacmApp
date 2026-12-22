import {
  createBottomTabNavigator,
  type BottomTabBarProps,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import {
  Building2,
  FileSignature,
  LayoutGrid,
  Map as MapIcon,
  type LucideIcon,
} from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import {
  CompanyContractsScreen,
  CompanyDashboardScreen,
  CompanyProjectsScreen,
  PostRequirementScreen,
} from '@/features/companyAccount';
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

/** A tab's label and icon for one role, given to the custom tab bar. */
function tabOptions(title: string, Icon: LucideIcon): BottomTabNavigationOptions {
  return {
    title,
    tabBarIcon: ({ color, size }) => <Icon size={size} color={color} />,
  };
}

/**
 * Five tabs for everyone, with the gold button in the middle. A company and
 * its officers get their own set (design 46): Dashboard, Projects, Post need,
 * Contracts and Company. The route names stay the same, so links into a tab
 * work for every role.
 */
export function MainTabNavigator() {
  const { t } = useTranslation();
  const isCompany = useSessionStore(
    state => state.role === 'company' || state.role === 'company_officer',
  );

  if (isCompany) {
    return (
      <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
        <Tab.Screen
          name="Home"
          component={CompanyDashboardScreen}
          options={tabOptions(t('tabs.dashboard'), LayoutGrid)}
        />
        <Tab.Screen
          name="Search"
          component={CompanyProjectsScreen}
          options={tabOptions(t('companyTabs.projects'), MapIcon)}
        />
        <Tab.Screen
          name="PostJob"
          component={PostRequirementScreen}
          options={{ title: t('tabs.postNeed') }}
        />
        <Tab.Screen
          name="Sites"
          component={CompanyContractsScreen}
          options={tabOptions(t('contracts.title'), FileSignature)}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileScreen}
          options={tabOptions(t('companyTabs.company'), Building2)}
        />
      </Tab.Navigator>
    );
  }

  return (
    <Tab.Navigator screenOptions={{ headerShown: false }} tabBar={renderTabBar}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="PostJob" component={PostJobScreen} />
      <Tab.Screen name="Sites" component={MySitesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
