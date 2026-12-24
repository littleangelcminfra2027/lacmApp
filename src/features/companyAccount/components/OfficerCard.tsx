import { Mail, Trash2, User } from 'lucide-react-native';
import { Controller, type Control } from 'react-hook-form';
import { Pressable, StyleSheet, Switch, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Badge, Card, TextField } from '@/components';
import { useFieldErrorText } from '@/forms';
import { colors, spacing } from '@/theme';

import type {
  CompanySignupInput,
  CompanySignupValues,
} from '../schemas/companySignupSchema';

import { LevelPicker } from './LevelPicker';

export interface OfficerCardProps {
  control: Control<CompanySignupInput, unknown, CompanySignupValues>;
  index: number;
  /** The first officer is the person registering; their details were filled in step 1. */
  isAdmin: boolean;
  onRemove?: () => void;
}

/** One officer in step 2 of company signup (design 58). */
export function OfficerCard({ control, index, isAdmin, onRemove }: OfficerCardProps) {
  const { t } = useTranslation();
  const errorText = useFieldErrorText();

  return (
    <Card style={styles.card}>
      {isAdmin ? (
        <View style={styles.adminRow}>
          <AppText variant="bodyStrong" style={styles.flex}>
            {t('companySignup.you')}
          </AppText>
          <Badge label={t('companySignup.admin')} tone="accent" />
        </View>
      ) : (
        <>
          <View style={styles.adminRow}>
            <AppText variant="bodyStrong" style={styles.flex}>
              {t('companySignup.officerNumber', { number: index + 1 })}
            </AppText>
            {onRemove ? (
              <Pressable
                onPress={onRemove}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={t('companySignup.removeOfficer', {
                  number: index + 1,
                })}
              >
                <Trash2 size={18} color={colors.danger} />
              </Pressable>
            ) : null}
          </View>
          <Controller
            control={control}
            name={`officers.${index}.name`}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label={t('companySignup.officerName')}
                icon={User}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="words"
                error={errorText(fieldState.error)}
              />
            )}
          />
          <Controller
            control={control}
            name={`officers.${index}.level`}
            render={({ field: { value, onChange } }) => (
              <LevelPicker value={value} onChange={onChange} />
            )}
          />
          <Controller
            control={control}
            name={`officers.${index}.email`}
            render={({ field: { value, onChange, onBlur }, fieldState }) => (
              <TextField
                label={t('companySignup.workEmail')}
                icon={Mail}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                error={errorText(fieldState.error)}
              />
            )}
          />
        </>
      )}
      <Controller
        control={control}
        name={`officers.${index}.listed`}
        render={({ field: { value, onChange } }) => (
          <View style={styles.listedRow}>
            <AppText variant="label" style={styles.flex}>
              {t('companySignup.showInDirectory')}
            </AppText>
            <Switch
              value={value}
              onValueChange={onChange}
              trackColor={{ true: colors.primaryLight, false: colors.borderStrong }}
              thumbColor={colors.surface}
              accessibilityLabel={t('companySignup.showInDirectoryFor', {
                number: index + 1,
              })}
            />
          </View>
        )}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  flex: {
    flex: 1,
  },
  adminRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  listedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
