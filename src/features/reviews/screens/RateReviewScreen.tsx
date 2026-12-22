import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import {
  AppHeader,
  AppText,
  Avatar,
  Button,
  Card,
  Chip,
  Screen,
  TextField,
} from '@/components';
import { useFieldErrorText } from '@/forms';
import type { RootStackScreenProps } from '@/navigation/types';
import { spacing } from '@/theme';
import { formatShortDate } from '@/utils/date';

import { StarPicker } from '../components/StarPicker';
import { isRating, REVIEW_MAX_LENGTH, REVIEW_TAGS } from '../constants/reviews';
import { useSubmitReview } from '../hooks/useSubmitReview';
import {
  EMPTY_REVIEW,
  reviewSchema,
  type ReviewInput,
  type ReviewValues,
} from '../schemas/reviewSchema';

type Props = RootStackScreenProps<'RateReview'>;

/** "Rate your experience" (design screen 83). */
export function RateReviewScreen({ navigation, route }: Props) {
  const { t, i18n } = useTranslation();
  const subject = route.params;
  const errorText = useFieldErrorText();
  const submit = useSubmitReview(subject);

  const { control, handleSubmit } = useForm<ReviewInput, unknown, ReviewValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: EMPTY_REVIEW,
  });
  const rating = useWatch({ control, name: 'rating' });

  const send = handleSubmit(values =>
    submit.mutate(values, { onSuccess: () => navigation.goBack() }),
  );

  return (
    <Screen
      scroll
      edges={['bottom']}
      header={<AppHeader title={t('reviews.title')} onBack={navigation.goBack} />}
      footer={
        <>
          {submit.isError ? (
            <AppText variant="caption" color="danger" align="center">
              {t('reviews.submitFailed')}
            </AppText>
          ) : null}
          <Button title={t('reviews.submit')} onPress={send} loading={submit.isPending} />
        </>
      }
      contentStyle={styles.content}
    >
      <Card style={styles.subject}>
        <Avatar name={subject.name} size={56} />
        <AppText variant="heading" align="center">
          {subject.name}
        </AppText>
        <AppText variant="caption" color="textSecondary" align="center">
          {t('reviews.subjectMeta', {
            work: subject.work,
            area: subject.area,
            date: formatShortDate(subject.finishedOn, i18n.language),
          })}
        </AppText>
        <Controller
          control={control}
          name="rating"
          render={({ field: { value, onChange }, fieldState }) => (
            <View style={styles.stars}>
              <StarPicker value={value} onChange={onChange} />
              {fieldState.error ? (
                <AppText variant="caption" color="danger" align="center">
                  {errorText(fieldState.error)}
                </AppText>
              ) : (
                <AppText variant="bodyStrong" color="accentDark" align="center">
                  {isRating(rating)
                    ? t(`reviews.ratingWords.${rating}`)
                    : t('reviews.tapToRate')}
                </AppText>
              )}
            </View>
          )}
        />
      </Card>

      <Controller
        control={control}
        name="tags"
        render={({ field: { value, onChange } }) => (
          <View style={styles.section}>
            <AppText variant="subheading" accessibilityRole="header">
              {t('reviews.wentWell')}
            </AppText>
            <View style={styles.chips}>
              {REVIEW_TAGS.map(tag => {
                const selected = value.includes(tag);
                return (
                  <Chip
                    key={tag}
                    label={t(`reviews.tags.${tag}`)}
                    selected={selected}
                    onPress={() =>
                      onChange(
                        selected ? value.filter(item => item !== tag) : [...value, tag],
                      )
                    }
                  />
                );
              })}
            </View>
          </View>
        )}
      />

      <Controller
        control={control}
        name="text"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextField
            label={t('reviews.writeReview')}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={t('reviews.reviewPlaceholder')}
            multiline
            maxLength={REVIEW_MAX_LENGTH}
            style={styles.multiline}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  subject: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  stars: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  section: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
});
