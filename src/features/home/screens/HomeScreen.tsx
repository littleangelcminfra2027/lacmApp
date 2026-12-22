import type { MainTabScreenProps } from '@/navigation/types';
import { usePreferencesStore } from '@/store/preferencesStore';

import { FullHomeView } from '../components/FullHomeView';
import { SimpleHomeView } from '../components/SimpleHomeView';

type Props = MainTabScreenProps<'Home'>;

/** Shows the full or the simple home, as chosen in Profile or on the home header. */
export function HomeScreen({ navigation }: Props) {
  const homeMode = usePreferencesStore(state => state.homeMode);
  const setHomeMode = usePreferencesStore(state => state.setHomeMode);

  const openSearch = () => navigation.navigate('Search');
  const openPostJob = () => navigation.navigate('PostJob');

  if (homeMode === 'simple') {
    return (
      <SimpleHomeView
        onSearch={openSearch}
        onPostJob={openPostJob}
        onSwitchToFull={() => setHomeMode('full')}
      />
    );
  }

  return (
    <FullHomeView
      onSearch={openSearch}
      onPostJob={openPostJob}
      onSwitchToSimple={() => setHomeMode('simple')}
      onOpenWorker={workerId => navigation.navigate('WorkerProfile', { workerId })}
      onOpenMachine={machineId => navigation.navigate('MachineProfile', { machineId })}
    />
  );
}
