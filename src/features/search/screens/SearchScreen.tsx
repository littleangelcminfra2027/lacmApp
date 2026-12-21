import { Search } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, EmptyState, Screen } from '@/components';

/** Placeholder until this flow is built. */
export function SearchScreen() {
  const { t } = useTranslation();
  return (
    <Screen edges={[]} header={<AppHeader title={t('tabs.search')} />}>
      <EmptyState
        icon={Search}
        title={t('comingSoon.title')}
        body={t('comingSoon.body')}
      />
    </Screen>
  );
}
