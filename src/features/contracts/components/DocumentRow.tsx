import { Download, FileText } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, IconTile } from '@/components';
import { colors, spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';

import type { ContractDocument } from '../api/types';

export interface DocumentRowProps {
  document: ContractDocument;
  /** Shown before the signed state, e.g. the work order and vendor. */
  context?: string;
}

/** A signed (or waiting) contract document, with a download when there is a file. */
export function DocumentRow({ document, context }: DocumentRowProps) {
  const { t, i18n } = useTranslation();
  const state = document.signedOn
    ? t('contracts.signedOn', { date: formatShortDate(document.signedOn, i18n.language) })
    : t('contracts.waitingForSignature');
  const { url } = document;

  return (
    <View style={styles.row}>
      <IconTile icon={FileText} tone="accent" size={36} />
      <View style={styles.flex}>
        <AppText variant="bodyStrong" numberOfLines={1}>
          {document.name}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          {context ? `${context} · ${state}` : state}
        </AppText>
      </View>
      {url ? (
        <Pressable
          onPress={() => Linking.openURL(url)}
          accessibilityRole="button"
          accessibilityLabel={t('contracts.download', { name: document.name })}
          hitSlop={spacing.sm}
        >
          <Download size={20} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
