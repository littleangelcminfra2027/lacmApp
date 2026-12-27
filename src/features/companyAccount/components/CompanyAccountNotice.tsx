import { Building2, ClipboardCheck, WifiOff } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

import { EmptyState } from '@/components';
import { useSessionStore } from '@/store/sessionStore';

import { useCompanyDashboard } from '../hooks/useCompanyDashboard';

/**
 * Fills a company tab while there is no approved company to show: the account
 * didn't load, doesn't exist, was turned down or is still being checked.
 */
export function CompanyAccountNotice() {
  const { t } = useTranslation();
  const { data: dashboard, isError, refetch } = useCompanyDashboard();
  const role = useSessionStore(state => state.role);
  const reopenSignup = useSessionStore(state => state.reopenSignup);
  const clearRole = useSessionStore(state => state.clearRole);

  if (isError) {
    return (
      <EmptyState
        icon={WifiOff}
        title={t('errors.generic')}
        actionLabel={t('common.retry')}
        onAction={() => {
          void refetch();
        }}
      />
    );
  }
  if (!dashboard) {
    // Officers get in with their work email, which the role screen explains.
    return (
      <EmptyState
        icon={Building2}
        title={t('companyDashboard.noAccount')}
        body={t('companyDashboard.noAccountHint')}
        actionLabel={
          role === 'company' ? t('companySignup.title') : t('profile.switchRole')
        }
        onAction={role === 'company' ? () => reopenSignup('company') : clearRole}
      />
    );
  }
  const rejected = dashboard.account.status === 'rejected';
  return (
    <EmptyState
      icon={ClipboardCheck}
      title={t(
        rejected ? 'companyDashboard.rejectedTitle' : 'companyDashboard.reviewTitle',
      )}
      body={t(rejected ? 'companyDashboard.rejectedBody' : 'companyDashboard.reviewBody')}
    />
  );
}
