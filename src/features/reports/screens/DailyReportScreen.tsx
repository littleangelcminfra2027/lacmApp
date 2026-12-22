import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Share2, UsersRound, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  Chip,
  IconTile,
  LoadingView,
  PeriodNavigator,
  Screen,
  TextField,
} from '@/components';
import { useAttendance } from '@/features/labour';
import {
  DEFAULT_UNITS,
  SITE_MATERIALS,
  useMaterialUsage,
  type SiteMaterial,
} from '@/features/materials';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { daysFromToday, formatShortDate, parseIsoDate, toIsoDate } from '@/utils/date';

import { useDailyReport, useSaveDailyReport } from '../hooks/useDailyReport';
import {
  dailyReportSchema,
  EMPTY_DAILY_REPORT,
  type DailyReportInput,
  type DailyReportValues,
} from '../schemas/dailyReportSchema';

type Props = RootStackScreenProps<'DailyReport'>;

function shiftDay(isoDate: string, step: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + step);
  return toIsoDate(date);
}

/** "Daily site report" (design screen 31): the day's work, problems and material use. */
export function DailyReportScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { siteId, siteName } = route.params;
  const errorText = useFieldErrorText();
  const [date, setDate] = useState(() => toIsoDate(new Date()));
  const [pickingMaterial, setPickingMaterial] = useState(false);

  const report = useDailyReport(siteId, date);
  const usage = useMaterialUsage(siteId);
  const attendance = useAttendance(siteId, date);
  const save = useSaveDailyReport(siteId);

  const { control, handleSubmit, reset, getValues } = useForm<
    DailyReportInput,
    unknown,
    DailyReportValues
  >({
    resolver: zodResolver(dailyReportSchema),
    defaultValues: EMPTY_DAILY_REPORT,
  });
  const materialRows = useFieldArray({ control, name: 'materialUsed' });

  // Show what was saved for the chosen day, or an empty report.
  useEffect(() => {
    if (report.data === undefined || usage.data === undefined) {
      return;
    }
    reset({
      workDone: report.data?.workDone ?? '',
      issues: report.data?.issues ?? '',
      materialUsed: usage.data
        .filter(used => used.date === date)
        .map(used => ({
          material: used.material,
          quantity: String(used.quantity),
          unit: used.unit,
        })),
    });
  }, [report.data, usage.data, date, reset]);

  const moveDay = (step: number) => {
    save.reset();
    setDate(current => shiftDay(current, step));
  };

  const addMaterial = (material: SiteMaterial) => {
    materialRows.append({ material, quantity: '', unit: DEFAULT_UNITS[material] });
    setPickingMaterial(false);
  };

  const submit = handleSubmit(values => save.mutate({ date, values }));

  const counts = (attendance.data ?? []).reduce(
    (result, entry) => ({ ...result, [entry.mark]: result[entry.mark] + 1 }),
    { present: 0, half: 0, absent: 0 },
  );
  const workersLine =
    (attendance.data ?? []).length > 0
      ? t('reports.workersLine', counts)
      : t('reports.attendanceNotMarked');

  const share = () => {
    const values = getValues();
    const materialLines = values.materialUsed
      .filter(row => row.quantity)
      .map(row =>
        t('reports.shareMaterial', {
          material: t(`materials.types.${row.material}`),
          quantity: row.quantity,
          unit: t(`materials.units.${row.unit}`),
        }),
      );
    const lines = [
      t('reports.shareTitle', {
        site: siteName,
        date: formatShortDate(date, i18n.language),
      }),
      t('reports.shareWork', { text: values.workDone.trim() || '-' }),
      values.issues.trim()
        ? t('reports.shareIssues', { text: values.issues.trim() })
        : '',
      t('reports.shareWorkers', { text: workersLine }),
      ...materialLines,
    ].filter(Boolean);
    Share.share({ message: lines.join('\n') }).catch(error =>
      console.warn('Could not open the share sheet', error),
    );
  };

  const isToday = daysFromToday(date) === 0;
  const loading = report.isPending || usage.isPending;

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('reports.title')}
          subtitle={siteName}
          onBack={navigation.goBack}
        />
      }
      footer={
        <>
          {save.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('reports.saveFailed')}
            </AppText>
          ) : null}
          <View style={styles.buttons}>
            <Button
              title={t('reports.share')}
              onPress={share}
              variant="outline"
              icon={Share2}
              style={styles.flex}
            />
            <Button
              title={save.isSuccess ? t('reports.saved') : t('reports.save')}
              onPress={submit}
              loading={save.isPending}
              style={styles.flex}
            />
          </View>
        </>
      }
      contentStyle={styles.content}
    >
      <PeriodNavigator
        label={
          isToday
            ? t('labour.today', { date: formatShortDate(date, i18n.language) })
            : formatShortDate(date, i18n.language)
        }
        onPrevious={() => moveDay(-1)}
        onNext={() => moveDay(1)}
        nextDisabled={isToday}
      />

      {loading ? (
        <LoadingView />
      ) : (
        <>
          <FormSection title={t('reports.todayTitle')}>
            <Controller
              control={control}
              name="workDone"
              render={({ field: { value, onChange, onBlur }, fieldState }) => (
                <TextField
                  label={t('reports.workDone')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('reports.workDonePlaceholder')}
                  multiline
                  style={styles.multiline}
                  error={errorText(fieldState.error)}
                />
              )}
            />
            <Controller
              control={control}
              name="issues"
              render={({ field: { value, onChange, onBlur } }) => (
                <TextField
                  label={t('reports.issues')}
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  placeholder={t('reports.issuesPlaceholder')}
                  multiline
                  style={styles.multiline}
                />
              )}
            />
          </FormSection>

          <FormSection title={t('reports.materialTitle')}>
            {materialRows.fields.length === 0 ? (
              <AppText variant="caption" color="textSecondary">
                {t('reports.noMaterial')}
              </AppText>
            ) : null}
            {materialRows.fields.map((row, index) => (
              <View key={row.id} style={styles.materialRow}>
                <AppText variant="bodyStrong" style={styles.materialName}>
                  {t(`materials.types.${row.material}`)}
                </AppText>
                <View style={styles.flex}>
                  <Controller
                    control={control}
                    name={`materialUsed.${index}.quantity`}
                    render={({ field: { value, onChange, onBlur }, fieldState }) => (
                      <TextField
                        accessibilityLabel={t('reports.quantityOf', {
                          material: t(`materials.types.${row.material}`),
                        })}
                        value={value}
                        onChangeText={text => onChange(text.replace(/[^\d.]/g, ''))}
                        onBlur={onBlur}
                        keyboardType="decimal-pad"
                        maxLength={9}
                        right={
                          <AppText variant="label" color="textSecondary">
                            {t(`materials.units.${row.unit}`)}
                          </AppText>
                        }
                        error={errorText(fieldState.error)}
                      />
                    )}
                  />
                </View>
                <Pressable
                  onPress={() => materialRows.remove(index)}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel={t('reports.removeMaterial', {
                    material: t(`materials.types.${row.material}`),
                  })}
                >
                  <X size={20} color={colors.textMuted} />
                </Pressable>
              </View>
            ))}
            {pickingMaterial ? (
              <View style={styles.chips}>
                {SITE_MATERIALS.map(material => (
                  <Chip
                    key={material}
                    label={t(`materials.types.${material}`)}
                    onPress={() => addMaterial(material)}
                  />
                ))}
              </View>
            ) : (
              <Button
                title={t('reports.addMaterial')}
                onPress={() => setPickingMaterial(true)}
                variant="ghost"
                size="md"
                icon={Plus}
              />
            )}
          </FormSection>

          <AppText variant="subheading" accessibilityRole="header">
            {t('reports.filledInTitle')}
          </AppText>
          <Card style={styles.filled}>
            <IconTile icon={UsersRound} size={40} />
            <View style={styles.flex}>
              <AppText variant="caption" color="textSecondary">
                {t('reports.workers')}
              </AppText>
              <AppText variant="bodyStrong">{workersLine}</AppText>
            </View>
          </Card>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  materialRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  materialName: {
    width: 96,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filled: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  buttons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
