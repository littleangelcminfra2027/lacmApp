import { useTranslation } from 'react-i18next';

import type { NewProjectNeed } from '@/features/network';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import {
  DAY_RATE_LINES,
  REQUIREMENT_LINE_NEEDS,
  REQUIREMENT_LINES,
  type RequirementLine,
} from '../constants/companyAccount';
import type { PostRequirementValues } from '../schemas/postRequirementSchema';

const PEOPLE_LINES: readonly RequirementLine[] = ['labour', 'operators', 'contractors'];
const VEHICLE_LINES: readonly RequirementLine[] = ['dumpers', 'hydra', 'campers'];

/**
 * Turns a requirement into the needs listed on the project, and into the
 * short summary on the done screen. Needs are written in the poster's
 * language, as anything a company types would be.
 */
export function useRequirementText() {
  const { t, i18n } = useTranslation();

  const countsOf = (values: PostRequirementValues, lines: readonly RequirementLine[]) =>
    lines
      .filter(line => values.quantities[line] > 0)
      .map(line =>
        t(`postRequirement.counts.${line}`, { count: values.quantities[line] }),
      )
      .join(' · ');

  const needsOf = (values: PostRequirementValues): NewProjectNeed[] => {
    const shared = [
      t('postRequirement.detail.period', {
        date: formatShortDate(values.startsOn, i18n.language),
        count: values.durationMonths,
      }),
      values.siteLocation,
      t('postRequirement.detail.payment', { count: values.paymentDays }),
    ];
    return REQUIREMENT_LINES.filter(line => values.quantities[line] > 0).map(line => {
      const dayRate =
        values.dayRate && DAY_RATE_LINES.includes(line)
          ? t('postRequirement.detail.dayRate', {
              min: formatRupees(values.dayRate.min),
              max: formatRupees(values.dayRate.max),
            })
          : null;
      const { kind, rateUnit } = REQUIREMENT_LINE_NEEDS[line];
      return {
        kind,
        rateUnit,
        title: t(`postRequirement.lines.${line}.title`),
        detail: [dayRate, ...shared].filter(part => part !== null).join(' · '),
        quantity: values.quantities[line],
      };
    });
  };

  return {
    needsOf,
    peopleOf: (values: PostRequirementValues) => countsOf(values, PEOPLE_LINES),
    vehiclesOf: (values: PostRequirementValues) => countsOf(values, VEHICLE_LINES),
  };
}
