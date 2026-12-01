// Light SVG overview. Only AVAILABLE values are drawn; every bar carries a
// direct label so separation never relies on colour alone.
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Text } from '@/components/ui';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';
import { useTheme } from '@/theme';
import type { MetricResult } from '../state/aggregation';

export interface MetricBarsProps {
  readonly metrics: readonly MetricResult[];
  readonly testID?: string;
}

export function MetricBars({ metrics, testID }: MetricBarsProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const format = useHomeFormatters();

  const rows = metrics
    .filter((metric) => metric.availability === 'value' && metric.count?.kind === 'value')
    .map((metric) => ({
      key: metric.key,
      definitionKey: metric.definitionKey,
      value: metric.count?.kind === 'value' ? metric.count.value : 0,
    }));

  if (rows.length === 0) {
    return (
      <Text variant="caption" color="secondary" testID={testID ? `${testID}-empty` : undefined}>
        {t('learn:impact.screen.noData')}
      </Text>
    );
  }

  const max = rows.reduce((acc, row) => Math.max(acc, row.value), 1);

  return (
    <View style={{ gap: theme.spacing[3] }} testID={testID}>
      {rows.map((row) => {
        const percent = Math.max(1, Math.round((row.value / max) * 100));
        return (
          <View key={row.key} style={{ gap: theme.spacing[1] }}>
            <View style={[styles.row, { gap: theme.spacing[2] }]}>
              <Text variant="caption" color="secondary" style={styles.grow} numberOfLines={2}>
                {t(row.definitionKey)}
              </Text>
              <Text variant="captionStrong">{format.number(row.value)}</Text>
            </View>
            <Svg
              width="100%"
              height={8}
              viewBox="0 0 100 8"
              preserveAspectRatio="none"
              testID={testID ? `${testID}-bar-${row.key}` : undefined}
            >
              <Rect x="0" y="0" width="100" height="8" rx="4" fill={theme.colors.bg.raised} />
              <Rect
                x="0"
                y="0"
                width={String(percent)}
                height="8"
                rx="4"
                fill={theme.colors.accent.fill}
              />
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
