import { useTranslation } from 'react-i18next';

import { DoneView, LoadingView } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { callPhone } from '@/utils/contact';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { useMyJob } from '../hooks/useJobs';

type Props = RootStackScreenProps<'WorkerHired'>;

/** "Done: worker hired" (design screen 71). */
export function WorkerHiredScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { data: job } = useMyJob(route.params.jobId);
  const worker = job?.applicants.find(
    applicant => applicant.workerId === route.params.workerId,
  );

  if (!job || !worker) {
    return <LoadingView />;
  }

  const firstName = worker.name.split(' ')[0] ?? worker.name;

  return (
    <DoneView
      title={t('jobs.hiredTitle', { name: worker.name })}
      body={t('jobs.hiredBody', { name: firstName })}
      details={[
        { label: t('jobs.hiredWork'), value: t(`jobs.trades.${job.trade}`) },
        {
          label: t('jobs.hiredRate'),
          value: `${formatRupees(worker.dailyRate)}${t('common.perDay')}`,
        },
        {
          label: t('jobs.hiredStarts'),
          value: formatShortDate(job.startDate, i18n.language),
        },
        { label: t('jobs.hiredSite'), value: job.siteLocation },
      ]}
      primaryAction={{
        title: t('jobs.callWorker', { name: firstName }),
        onPress: () => callPhone(worker.phone),
      }}
      secondaryAction={{
        title: t('jobs.backToJobs'),
        onPress: () => navigation.popTo('MyJobs'),
      }}
    />
  );
}
