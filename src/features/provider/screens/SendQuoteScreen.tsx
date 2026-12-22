import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, Plus, Send } from 'lucide-react-native';
import { useState } from 'react';
import {
  Controller,
  useFieldArray,
  useForm,
  useWatch,
  type FieldErrors,
} from 'react-hook-form';
import { StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Button,
  Card,
  DatePickerField,
  DoneView,
  EmptyState,
  IconTile,
  LoadingView,
  Screen,
  TextField,
} from '@/components';
import { FormSection, useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, radius, spacing } from '@/theme';
import { addDays, formatShortDate, toIsoDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import type { QuoteRequest } from '../api/types';
import { LineItemRow } from '../components/LineItemRow';
import { MAX_LINE_ITEMS, QUOTE_VALID_DAYS } from '../constants/provider';
import { useRequest, useSendQuote } from '../hooks/useProvider';
import { customerPeer } from '../utils/peers';
import {
  EMPTY_LINE_ITEM,
  emptyQuote,
  lineItemsTotal,
  quoteSchema,
  type QuoteInput,
  type QuoteValues,
} from '../schemas/quoteSchema';

type Props = RootStackScreenProps<'SendQuote'>;

interface QuoteFormProps {
  request: QuoteRequest;
  onClose: () => void;
  onOpenChat: () => void;
}

function QuoteForm({ request, onClose, onOpenChat }: QuoteFormProps) {
  const { t, i18n } = useTranslation();
  const errorText = useFieldErrorText();
  const send = useSendQuote();
  const today = toIsoDate(new Date());
  // The line being edited; a new quote opens on its first, empty line.
  const [editingIndex, setEditingIndex] = useState<number | null>(0);

  const { control, handleSubmit, trigger } = useForm<QuoteInput, unknown, QuoteValues>({
    resolver: zodResolver(quoteSchema),
    defaultValues: emptyQuote(request.dueDate),
  });
  const lines = useFieldArray({ control, name: 'lineItems' });
  const lineItems = useWatch({ control, name: 'lineItems' });
  const startDate = useWatch({ control, name: 'startDate' });
  const validForWeek = useWatch({ control, name: 'validForWeek' });
  const total = lineItemsTotal(lineItems);
  const validUntil = addDays(today, QUOTE_VALID_DAYS);

  const finishEditing = async (index: number) => {
    if (await trigger(`lineItems.${index}`)) {
      setEditingIndex(null);
    }
  };

  const addLine = () => {
    lines.append(EMPTY_LINE_ITEM);
    setEditingIndex(lines.fields.length);
  };

  const removeLine = (index: number) => {
    lines.remove(index);
    setEditingIndex(null);
  };

  // Open the first line with a problem so its error is visible.
  const showFirstBadLine = (errors: FieldErrors<QuoteInput>) => {
    const badIndex = errors.lineItems
      ? lineItems.findIndex((_, index) => errors.lineItems?.[index] !== undefined)
      : -1;
    if (badIndex >= 0) {
      setEditingIndex(badIndex);
    }
  };

  const submit = handleSubmit(
    values =>
      send.mutate({
        requestId: request.id,
        lineItems: values.lineItems,
        total: values.lineItems.reduce((sum, item) => sum + item.amount, 0),
        startDate: values.startDate,
        finishBy: values.finishBy,
        note: values.note,
        validUntil: values.validForWeek ? validUntil : null,
      }),
    showFirstBadLine,
  );

  if (send.isSuccess) {
    const sent = send.variables;
    return (
      <DoneView
        title={t('provider.quoteSentTitle', { name: request.customerName })}
        body={t(
          sent.validUntil ? 'provider.quoteSentBodyValid' : 'provider.quoteSentBody',
          {
            count: QUOTE_VALID_DAYS,
          },
        )}
        details={[
          { label: t('provider.sentWork'), value: request.title },
          { label: t('provider.sentQuote'), value: formatRupees(sent.total) },
          ...(sent.validUntil
            ? [
                {
                  label: t('provider.sentValidTill'),
                  value: formatShortDate(sent.validUntil, i18n.language),
                },
              ]
            : []),
        ]}
        primaryAction={{ title: t('provider.backToRequests'), onPress: onClose }}
        secondaryAction={{ title: t('provider.openChat'), onPress: onOpenChat }}
      />
    );
  }

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={
        <AppHeader
          title={t('provider.sendQuote')}
          subtitle={t('provider.quoteFor', { name: request.customerName })}
          onBack={onClose}
        />
      }
      footer={
        <>
          {send.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('provider.quoteFailed')}
            </AppText>
          ) : null}
          <Button
            title={t('provider.sendQuoteTotal', { amount: formatRupees(total) })}
            onPress={submit}
            icon={Send}
            loading={send.isPending}
          />
        </>
      }
      contentStyle={styles.content}
    >
      <Card style={styles.summary}>
        <IconTile icon={FileText} tone="accent" size={40} />
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{request.title}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('provider.quoteRequestMeta', {
              area: request.area,
              date: formatShortDate(request.dueDate, i18n.language),
            })}
          </AppText>
        </View>
      </Card>

      <View style={styles.section}>
        <AppText variant="subheading" accessibilityRole="header">
          {t('provider.lineItems')}
        </AppText>
        <Card style={styles.lines}>
          {lines.fields.map((line, index) => (
            <View key={line.id} style={index > 0 ? styles.divider : null}>
              <LineItemRow
                control={control}
                index={index}
                editing={editingIndex === index}
                onEdit={() => setEditingIndex(index)}
                onDone={() => {
                  void finishEditing(index);
                }}
                onRemove={() => removeLine(index)}
                canRemove={lines.fields.length > 1}
              />
            </View>
          ))}
          {lines.fields.length < MAX_LINE_ITEMS ? (
            <Button
              title={t('provider.addLineItem')}
              onPress={addLine}
              variant="ghost"
              size="md"
              icon={Plus}
              style={styles.addLine}
            />
          ) : null}
          <View style={[styles.totalRow, styles.divider]}>
            <AppText variant="subheading" style={styles.flex}>
              {t('provider.total')}
            </AppText>
            <AppText variant="heading" color="primary">
              {formatRupees(total)}
            </AppText>
          </View>
        </Card>
      </View>

      <FormSection title={t('provider.datesAndNote')}>
        <View style={styles.dates}>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="startDate"
              render={({ field: { value, onChange }, fieldState }) => (
                <DatePickerField
                  label={t('provider.canStart')}
                  value={value}
                  onChange={onChange}
                  minDate={today}
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
          <View style={styles.flex}>
            <Controller
              control={control}
              name="finishBy"
              render={({ field: { value, onChange }, fieldState }) => (
                <DatePickerField
                  label={t('provider.finishBy')}
                  value={value}
                  onChange={onChange}
                  minDate={startDate}
                  error={errorText(fieldState.error)}
                />
              )}
            />
          </View>
        </View>
        <Controller
          control={control}
          name="note"
          render={({ field: { value, onChange, onBlur } }) => (
            <TextField
              label={t('provider.noteToCustomer')}
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t('provider.notePlaceholder')}
              multiline
              maxLength={500}
              style={styles.multiline}
            />
          )}
        />
        <Controller
          control={control}
          name="validForWeek"
          render={({ field: { value, onChange } }) => (
            <View style={styles.switchRow}>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">
                  {t('provider.validFor', { count: QUOTE_VALID_DAYS })}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {validForWeek
                    ? t('provider.validUntil', {
                        date: formatShortDate(validUntil, i18n.language),
                      })
                    : t('provider.noExpiry')}
                </AppText>
              </View>
              <Switch
                value={value}
                onValueChange={onChange}
                trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
                thumbColor={colors.surface}
                accessibilityLabel={t('provider.validFor', { count: QUOTE_VALID_DAYS })}
              />
            </View>
          )}
        />
      </FormSection>
    </Screen>
  );
}

/** "Send quote" for a customer's quote request (design screen 33). */
export function SendQuoteScreen({ navigation, route }: Props) {
  const { t } = useTranslation();
  const { data: request, isPending } = useRequest(route.params.requestId);

  if (isPending) {
    return (
      <Screen
        header={<AppHeader title={t('provider.sendQuote')} onBack={navigation.goBack} />}
      >
        <LoadingView />
      </Screen>
    );
  }
  if (request?.kind !== 'quote') {
    return (
      <Screen
        header={<AppHeader title={t('provider.sendQuote')} onBack={navigation.goBack} />}
      >
        <EmptyState icon={FileText} title={t('provider.requestNotFound')} />
      </Screen>
    );
  }
  return (
    <QuoteForm
      request={request}
      onClose={navigation.goBack}
      onOpenChat={() => navigation.replace('Chat', { peer: customerPeer(request) })}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
  lines: {
    paddingVertical: spacing.xs,
  },
  divider: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  addLine: {
    marginVertical: spacing.sm,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.primaryLight,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  dates: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
});
