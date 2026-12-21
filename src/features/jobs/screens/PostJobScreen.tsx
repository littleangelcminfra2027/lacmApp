import { Plus } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { AppHeader, EmptyState, Screen } from '@/components';

/** Placeholder until this flow is built. */
export function PostJobScreen() {
  const { t } = useTranslation();
  return (
    <Screen edges={[]} header={<AppHeader title={t('tabs.postJob')} />}>
      <EmptyState icon={Plus} title={t('comingSoon.title')} body={t('comingSoon.body')} />
    </Screen>
  );
}
