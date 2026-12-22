import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText, Chip } from '@/components';
import { spacing } from '@/theme';

import {
  MAX_SKILLS,
  SKILL_GROUPS,
  type SkillGroup,
  type SkillId,
} from '../constants/skills';

export interface SkillPickerProps {
  value: SkillId[];
  onChange: (skills: SkillId[]) => void;
}

const GROUPS = Object.keys(SKILL_GROUPS) as SkillGroup[];

/** Skill chips in groups. Stops adding at MAX_SKILLS; tapping a chosen chip removes it. */
export function SkillPicker({ value, onChange }: SkillPickerProps) {
  const { t } = useTranslation();
  const isFull = value.length >= MAX_SKILLS;

  const toggle = (skill: SkillId) => {
    if (value.includes(skill)) {
      onChange(value.filter(item => item !== skill));
    } else if (!isFull) {
      onChange([...value, skill]);
    }
  };

  return (
    <View style={styles.container}>
      {GROUPS.map(group => (
        <View key={group} style={styles.group}>
          <AppText variant="tiny" color="textSecondary">
            {t(`workerSignup.groups.${group}`).toUpperCase()}
          </AppText>
          <View style={styles.chips}>
            {SKILL_GROUPS[group].map(skill => (
              <Chip
                key={skill}
                label={t(`skills.${skill}`)}
                selected={value.includes(skill)}
                onPress={() => toggle(skill)}
              />
            ))}
          </View>
        </View>
      ))}
      {isFull ? (
        <AppText variant="caption" color="textSecondary">
          {t('workerSignup.skillsLimit', { max: MAX_SKILLS })}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.lg,
  },
  group: {
    gap: spacing.sm,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
