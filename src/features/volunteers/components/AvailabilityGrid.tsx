// Pure 7×3 grid UI. No Date, no timezone — indexes only (D-7).
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Text } from '@/components/ui';
import { useTheme } from '@/theme';
import {
  AVAILABILITY_DAYS,
  AVAILABILITY_SLOTS,
  AVAILABILITY_SLOT_KEYS,
  cellIndex,
  countAvailable,
  isValidAvailability,
  normalizeAvailability,
} from '../state/availability';

export interface AvailabilityGridProps {
  readonly value: readonly boolean[];
  readonly onToggle: (index: number) => void;
  readonly disabled?: boolean;
  readonly testID?: string;
}

export function AvailabilityGrid({
  value,
  onToggle,
  disabled = false,
  testID,
}: AvailabilityGridProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const grid = isValidAvailability(value) ? value : normalizeAvailability(value);

  return (
    <View style={{ gap: theme.spacing[2] }} testID={testID}>
      <View style={[styles.row, { gap: theme.spacing[2] }]}>
        <View style={styles.dayLabel} />
        {AVAILABILITY_SLOT_KEYS.map((slot) => (
          <Text key={slot} variant="caption" color="secondary" style={styles.cellLabel}>
            {t(`marketplace:volunteers.availability.${slot}`)}
          </Text>
        ))}
      </View>
      {Array.from({ length: AVAILABILITY_DAYS }, (_, day) => (
        <View key={day} style={[styles.row, { gap: theme.spacing[2] }]}>
          <Text variant="caption" color="secondary" style={styles.dayLabel}>
            {t(`marketplace:volunteers.availability.day${day + 1}`)}
          </Text>
          {Array.from({ length: AVAILABILITY_SLOTS }, (_, slot) => {
            const index = cellIndex(day, slot) ?? 0;
            const checked = grid[index] === true;
            return (
              <Pressable
                key={index}
                accessibilityRole="checkbox"
                accessibilityState={{ checked, disabled }}
                accessibilityLabel={`${t(`marketplace:volunteers.availability.day${day + 1}`)} ${t(
                  `marketplace:volunteers.availability.${AVAILABILITY_SLOT_KEYS[slot] ?? 'morning'}`,
                )}`}
                disabled={disabled}
                onPress={() => onToggle(index)}
                testID={testID ? `${testID}-cell-${index}` : undefined}
                style={[
                  styles.cell,
                  {
                    backgroundColor: checked
                      ? theme.colors.accent.fill
                      : theme.colors.bg.surface,
                    borderColor: checked
                      ? theme.colors.accent.fill
                      : theme.colors.border.subtle,
                    borderRadius: theme.radius.sm,
                    opacity: disabled ? 0.45 : 1,
                  },
                ]}
              />
            );
          })}
        </View>
      ))}
      <Text variant="caption" color="secondary" testID={testID ? `${testID}-count` : undefined}>
        {t('marketplace:volunteers.availability.selected', { count: countAvailable(grid) })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  dayLabel: { width: 64 },
  cellLabel: { flex: 1, textAlign: 'center' },
  cell: { flex: 1, height: 44, borderWidth: 1 },
});
