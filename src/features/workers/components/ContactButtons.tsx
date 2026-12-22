import { MessageCircle, Phone } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components';
import { spacing } from '@/theme';
import { callPhone, openWhatsApp } from '@/utils/contact';

export interface ContactButtonsProps {
  phone: string;
  /** Use the large size for the sticky bar on the profile screen. */
  size?: 'md' | 'lg';
}

/** Call and WhatsApp buttons for a worker. */
export function ContactButtons({ phone, size = 'md' }: ContactButtonsProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.row}>
      <Button
        title={t('common.call')}
        icon={Phone}
        variant="secondary"
        size={size}
        onPress={() => callPhone(phone)}
        style={styles.button}
      />
      <Button
        title={t('common.whatsapp')}
        icon={MessageCircle}
        variant={size === 'lg' ? 'primary' : 'secondary'}
        size={size}
        onPress={() => openWhatsApp(phone)}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  button: {
    flex: 1,
  },
});
