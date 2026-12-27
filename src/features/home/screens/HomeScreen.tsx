import { RequestsBanner } from '@/features/provider';
import type { MainTabScreenProps } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';
import { isProviderRole } from '@/types/user';

import { FullHomeView } from '../components/FullHomeView';
import type { HomeCategoryKey } from '../constants/categories';
import { SimpleHomeView } from '../components/SimpleHomeView';

type Props = MainTabScreenProps<'Home'>;

/** Shows the full or the simple home, as chosen in Profile or on the home header. */
export function HomeScreen({ navigation }: Props) {
  const homeMode = usePreferencesStore(state => state.homeMode);
  const setHomeMode = usePreferencesStore(state => state.setHomeMode);
  const role = useSessionStore(state => state.role);

  const openSearch = () => navigation.navigate('Search');
  const openPostJob = () => navigation.navigate('PostJob');
  const openMachines = () => navigation.navigate('MachineList');
  const openMaterials = () => navigation.navigate('Materials');
  const openNotifications = () => navigation.navigate('Notifications');
  const openCategory = (key: HomeCategoryKey) => {
    switch (key) {
      case 'companies':
      case 'contractors':
        navigation.navigate('Companies');
        break;
      case 'directory':
        navigation.navigate('Directory');
        break;
      case 'solarWind':
        navigation.navigate('Companies', { sector: 'solar' });
        break;
      case 'manpower':
        navigation.navigate('Search');
        break;
      case 'vehicles':
        navigation.navigate('MachineList');
        break;
      case 'rawMaterials':
        navigation.navigate('Materials');
        break;
      case 'tenders':
        navigation.navigate('Tenders');
        break;
      case 'projects':
        navigation.navigate('Projects');
        break;
      case 'industries':
      case 'billing':
        navigation.navigate('Departments');
        break;
    }
  };
  const banner = isProviderRole(role) ? (
    <RequestsBanner onPress={() => navigation.navigate('Requests')} />
  ) : null;

  if (homeMode === 'simple') {
    return (
      <SimpleHomeView
        onSearch={openSearch}
        onPostJob={openPostJob}
        onSwitchToFull={() => setHomeMode('full')}
        onOpenMachines={openMachines}
        onOpenMaterials={openMaterials}
        onOpenNotifications={openNotifications}
        banner={banner}
      />
    );
  }

  return (
    <FullHomeView
      onSearch={openSearch}
      onPostJob={openPostJob}
      onSwitchToSimple={() => setHomeMode('simple')}
      onSelectCategory={openCategory}
      onSeeAllCategories={() => navigation.navigate('Departments')}
      onSeeAllRequirements={() => navigation.navigate('LiveRequirements')}
      onOpenNotifications={openNotifications}
      banner={banner}
      onOpenWorker={workerId => navigation.navigate('WorkerProfile', { workerId })}
      onOpenMachine={machineId => navigation.navigate('MachineProfile', { machineId })}
      onSeeAllMachines={openMachines}
      onOpenMaterials={openMaterials}
    />
  );
}
