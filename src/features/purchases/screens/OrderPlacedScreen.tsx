import { useTranslation } from 'react-i18next';

import { DoneView, LoadingView } from '@/components';
import type { RootStackScreenProps } from '@/navigation/types';
import { callPhone } from '@/utils/contact';
import { formatShortDate } from '@/utils/date';
import { formatRupees } from '@/utils/format';

import { useRequestWithQuotes } from '../hooks/usePurchases';

type Props = RootStackScreenProps<'OrderPlaced'>;

/** "Done: order placed" (design screen 70). */
export function OrderPlacedScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const { data } = useRequestWithQuotes(route.params.requestId);
  const quote = data?.quotes.find(item => item.id === data.request.orderedQuoteId);

  if (!data || !quote) {
    return <LoadingView />;
  }

  const { request } = data;
  const { siteId, siteName } = request.deliverTo;
  const backHome = {
    title: t('purchases.backHome'),
    onPress: () => navigation.navigate('Main', { screen: 'Home' }),
  };

  return (
    <DoneView
      title={t('purchases.orderTitle', { shop: quote.supplierName })}
      body={t('purchases.orderBody')}
      details={[
        {
          label: t('purchases.orderItem'),
          value: t('purchases.orderItemValue', {
            item: request.item,
            quantity: request.quantity,
            unit: t(`materials.units.${request.unit}`),
          }),
        },
        { label: t('purchases.total'), value: formatRupees(quote.total) },
        {
          label: t('purchases.delivery'),
          value: formatShortDate(quote.deliveryDate, i18n.language),
        },
        { label: t('purchases.orderSite'), value: request.deliverTo.label },
      ]}
      primaryAction={
        siteId && siteName
          ? {
              title: t('purchases.addToLog'),
              onPress: () => navigation.replace('MaterialReceived', { siteId, siteName }),
            }
          : {
              title: t('purchases.callShop', { shop: quote.supplierName }),
              onPress: () => callPhone(quote.supplierPhone),
            }
      }
      secondaryAction={backHome}
    />
  );
}
