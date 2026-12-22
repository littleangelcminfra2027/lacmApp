import { RequestsBanner } from '@/features/provider';
import type { MainTabScreenProps } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';
import { isProviderRole } from '@/types/user';

import { FullHomeView } from '../components/FullHomeView';
import { SimpleHomeView } from '../components/SimpleHomeView';

type Props = MainTabScreenProps<'Home'>;

/** Shows the full or the simple home, as chosen in Profile or on the home header. */
export function HomeScreen({ navigation }: Props) {
  const homeMode = usePreferencesStore(state => state.homeMode);
  const setHomeMode = usePreferencesStore(state => state.setHomeMode);
  const role = useSessionStore(state => state.role);

  const openSearch = () => navigation.navigate('Search');
  const openPostJob = () => navigation.navigate('PostJob');
  const openMaterials = () => navigation.navigate('Materials');
  const openNotifications = () => navigation.navigate('Notifications');
  const banner = isProviderRole(role) ? (
    <RequestsBanner onPress={() => navigation.navigate('Requests')} />
  ) : null;

  if (homeMode === 'simple') {
    return (
      <SimpleHomeView
        onSearch={openSearch}
        onPostJob={openPostJob}
        onSwitchToFull={() => setHomeMode('full')}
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
      onOpenMaterials={openMaterials}
      onOpenNotifications={openNotifications}
      banner={banner}
      onOpenWorker={workerId => navigation.navigate('WorkerProfile', { workerId })}
      onOpenMachine={machineId => navigation.navigate('MachineProfile', { machineId })}
    />
  );
}
