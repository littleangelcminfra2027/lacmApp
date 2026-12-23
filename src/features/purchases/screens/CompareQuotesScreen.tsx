import { Box, FileText } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AnimatedListItem,
  AppHeader,
  AppText,
  Card,
  EmptyState,
  IconTile,
  LoadingView,
  Screen,
} from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { colors, spacing } from '@/theme';
import { callPhone } from '@/utils/contact';
import { formatShortDate } from '@/utils/date';

import { QuoteCard } from '../components/QuoteCard';
import { QuoteTable } from '../components/QuoteTable';
import { useAcceptQuote, useRequestWithQuotes } from '../hooks/usePurchases';
import { quoteHighlights } from '../utils/compareQuotes';

type Props = RootStackScreenProps<'CompareQuotes'>;

/** "Compare quotes" (design screen 21): prices from nearby shops for one request. */
export function CompareQuotesScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { requestId } = route.params;
  const { data, isPending, isError } = useRequestWithQuotes(requestId);
  const accept = useAcceptQuote(requestId);

  const header = (
    <AppHeader title={t('purchases.compareTitle')} onBack={navigation.goBack} />
  );

  if (isPending) {
    return (
      <Screen header={header}>
        <LoadingView />
      </Screen>
    );
  }
  if (isError) {
    return (
      <Screen header={header}>
        <EmptyState icon={FileText} title={t('purchases.loadFailed')} />
      </Screen>
    );
  }

  const { request, quotes } = data;
  const highlights = quoteHighlights(quotes);
  const waiting = request.askedSupplierIds.length - quotes.length;
  const unitName = t(`materials.units.${request.unit}`);
  const acceptingId = accept.isPending ? accept.variables : null;

  const acceptQuote = (quoteId: string) =>
    accept.mutate(quoteId, {
      onSuccess: () => navigation.replace('OrderPlaced', { requestId }),
    });

  return (
    <Screen scroll edges={['bottom']} header={header} contentStyle={styles.content}>
      <Card style={styles.summary}>
        <IconTile icon={Box} tone="accent" size={44} />
        <View style={styles.flex}>
          <AppText variant="subheading">{request.item}</AppText>
          <AppText variant="caption" color="textSecondary">
            {t('purchases.requestMeta', {
              quantity: request.quantity,
              unit: unitName,
              date: formatShortDate(request.deliverBy, i18n.language),
            })}
          </AppText>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {request.deliverTo.label}
          </AppText>
        </View>
      </Card>

      <View style={styles.status}>
        <View style={styles.dot} />
        <AppText variant="label" style={styles.flex}>
          {waiting > 0
            ? t('purchases.receivedAndWaiting', {
                count: quotes.length,
                waiting,
              })
            : t('purchases.received', { count: quotes.length })}
        </AppText>
      </View>

      {quotes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={t('purchases.noQuotesYet')}
          body={t('purchases.noQuotesHint')}
        />
      ) : (
        <>
          <QuoteTable
            quotes={quotes}
            highlights={highlights}
            perUnitLabel={t('purchases.perUnit', {
              unit: t(`materials.unitOne.${request.unit}`),
            })}
          />

          <AppText variant="subheading" accessibilityRole="header">
            {t('purchases.quoteDetails')}
          </AppText>
          {accept.isError ? (
            <AppText variant="caption" color="danger">
              {t('purchases.acceptFailed')}
            </AppText>
          ) : null}
          {quotes.map((quote, index) => (
            <AnimatedListItem key={quote.id} index={index}>
              <QuoteCard
                quote={quote}
                item={request.item}
                bestPrice={quote.id === highlights.bestPriceId}
                ordered={
                  request.orderedQuoteId === null
                    ? null
                    : request.orderedQuoteId === quote.id
                    ? 'this'
                    : 'other'
                }
                accepting={acceptingId === quote.id}
                onAccept={() => acceptQuote(quote.id)}
                onCall={() => callPhone(quote.supplierPhone)}
              />
            </AnimatedListItem>
          ))}
        </>
      )}
    </Screen>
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
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.success,
  },
  flex: {
    flex: 1,
  },
});
