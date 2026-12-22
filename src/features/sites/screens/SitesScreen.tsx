import { ClipboardList } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, EmptyState, Screen } from '@/components';

/** Placeholder until this flow is built. */
export function SitesScreen() {
  const { t } = useTranslation();
  return (
    <Screen edges={[]} header={<AppHeader title={t('tabs.sites')} />}>
      <EmptyState
        icon={ClipboardList}
        title={t('comingSoon.title')}
        body={t('comingSoon.body')}
      />
    </Screen>
  );
}
