import { Pencil, Trash2 } from 'lucide-react-native';
import { Controller, useWatch, type Control } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Button, TextField } from '@/components';
import { useFieldErrorText } from '@/forms';
import { colors, spacing } from '@/theme';
import { formatRupees } from '@/utils/format';

import type { QuoteInput, QuoteValues } from '../schemas/quoteSchema';

export interface LineItemRowProps {
  control: Control<QuoteInput, unknown, QuoteValues>;
  index: number;
  editing: boolean;
  onEdit: () => void;
  onDone: () => void;
  onRemove: () => void;
  /** The last line can't be removed: a quote needs at least one. */
  canRemove: boolean;
}

/** One line of a quote: shown as text, or as fields while it's being edited. */
export function LineItemRow({
  control,
  index,
  editing,
  onEdit,
  onDone,
  onRemove,
  canRemove,
}: LineItemRowProps) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();
  const item = useWatch({ control, name: `lineItems.${index}` });

  if (!editing) {
    const title = item.title.trim() || t('provider.untitledItem');
    return (
      <View style={styles.row}>
        <View style={styles.flex}>
          <AppText variant="bodyStrong">{title}</AppText>
          {item.detail.trim() ? (
            <AppText variant="caption" color="textSecondary">
              {item.detail.trim()}
            </AppText>
          ) : null}
        </View>
        <AppText variant="bodyStrong">{formatRupees(Number(item.amount) || 0)}</AppText>
        <Pressable
          onPress={onEdit}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={t('provider.editItem', { item: title })}
        >
          <Pencil size={18} color={colors.textSecondary} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.editor}>
      <Controller
        control={control}
        name={`lineItems.${index}.title`}
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <TextField
            label={t('provider.itemTitle')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('provider.itemTitlePlaceholder')}
            maxLength={60}
            error={errorText(fieldState.error)}
          />
        )}
      />
      <Controller
        control={control}
        name={`lineItems.${index}.detail`}
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label={t('provider.itemDetail')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('provider.itemDetailPlaceholder')}
            maxLength={60}
          />
        )}
      />
      <Controller
        control={control}
        name={`lineItems.${index}.amount`}
        render={({ field: { value, onChange, onBlur }, fieldState }) => (
          <TextField
            label={t('provider.itemAmount')}
            value={value}
            onChangeText={text => onChange(text.replace(/\D/g, ''))}
            onBlur={onBlur}
            keyboardType="number-pad"
            maxLength={7}
            prefix="₹"
            error={errorText(fieldState.error)}
          />
        )}
      />
      <View style={styles.editorButtons}>
        {canRemove ? (
          <Button
            title={t('provider.removeItem')}
            onPress={onRemove}
            variant="ghost"
            size="md"
            icon={Trash2}
            style={styles.flex}
          />
        ) : null}
        <Button
          title={t('provider.saveItem')}
          onPress={onDone}
          variant="secondary"
          size="md"
          style={styles.flex}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  editor: {
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  editorButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
