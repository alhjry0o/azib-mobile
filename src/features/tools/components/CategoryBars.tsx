// Simple SVG bars. Every bar carries a DIRECT label (category + amount), so
// separation never relies on colour alone. Colours come from theme tokens.
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Text } from '@/components/ui';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import { PLAN_CATEGORIES, planCategoryLabelKey } from '../budget/state/categories';

export interface CategoryBarsProps {
  readonly byCategory: Readonly<Record<string, number>>;
  readonly total: number;
  readonly testID?: string;
}

export function CategoryBars({ byCategory, total, testID }: CategoryBarsProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useHomeFormatters();

  const hues = [
    theme.colors.accent.fill,
    theme.colors.gold.fill,
    theme.colors.state.success,
    theme.colors.state.info,
    theme.colors.text.accent,
    theme.colors.state.danger,
  ];

  const rows = PLAN_CATEGORIES.map((category) => ({
    category,
    amount: byCategory[category] ?? 0,
  })).filter((row) => row.amount > 0);

  if (rows.length === 0) {
    return (
      <Text variant="caption" color="secondary" testID={testID ? `${testID}-empty` : undefined}>
        {t('tools:budget.editor.empty')}
      </Text>
    );
  }

  return (
    <View style={{ gap: theme.spacing[3] }} testID={testID}>
      {rows.map((row, index) => {
        const percent = total > 0 ? Math.round((row.amount / total) * 100) : 0;
        const hue = hues[index % hues.length] ?? theme.colors.accent.fill;
        return (
          <View key={row.category} style={{ gap: theme.spacing[1] }}>
            <View style={[styles.row, { gap: theme.spacing[2] }]}>
              <Text variant="captionStrong" style={styles.grow}>
                {t(planCategoryLabelKey(row.category))}
              </Text>
              <Text variant="caption" color="secondary">
                {format.number(row.amount)}
              </Text>
            </View>
            <Svg
              width="100%"
              height={10}
              viewBox="0 0 100 10"
              preserveAspectRatio="none"
              testID={testID ? `${testID}-bar-${row.category}` : undefined}
            >
              <Rect x="0" y="0" width="100" height="10" rx="5" fill={theme.colors.bg.raised} />
              <Rect x="0" y="0" width={String(percent)} height="10" rx="5" fill={hue} />
            </Svg>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  grow: { flex: 1 },
});
