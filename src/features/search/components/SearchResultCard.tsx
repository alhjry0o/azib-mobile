import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Badge, Button, Card, Text } from '@/components/ui';
import { href } from '@/constants/routes';
import { useDirection } from '@/hooks';
import { useTheme } from '@/theme';
import { searchTypeLabelKey } from '../state/allowlist';
import { highlightSegments } from '../state/highlight';
import type { RankedHit } from '../state/ranking';

export interface SearchResultCardProps {
  readonly hit: RankedHit;
  readonly query: string;
}

export function SearchResultCard({ hit, query }: SearchResultCardProps) {
  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslation();
  const { isRTL } = useDirection();
  const segments = highlightSegments(hit.doc.title, query);
  const align = isRTL ? ('right' as const) : ('left' as const);

  return (
    <Card style={{ gap: theme.spacing[2] }} testID={`search-result-${hit.doc.type}-${hit.doc.id}`}>
      <View style={[styles.row, { gap: theme.spacing[1] }]}>
        {segments.map((segment, index) => (
          <Text
            key={`${segment.text}-${index}`}
            variant="bodyStrong"
            color={segment.match ? 'gold' : 'primary'}
            style={{ textAlign: align }}
          >
            {segment.text}
          </Text>
        ))}
      </View>
      {hit.doc.subtitle ? (
        <Text variant="caption" color="secondary">
          {hit.doc.subtitle}
        </Text>
      ) : null}
      <View style={[styles.row, { gap: theme.spacing[2] }]}>
        <Badge
          variant="neutral"
          size="sm"
          label={t(searchTypeLabelKey(hit.doc.type))}
          testID={`search-result-type-${hit.doc.id}`}
        />
        {hit.doc.dataOrigin === 'demo' ? (
          <Badge variant="demo" size="sm" label={t('common:demo.badge')} />
        ) : null}
      </View>
      <Button
        variant="secondary"
        size="sm"
        label={t('common:search.open')}
        onPress={() => router.push(href(hit.doc.route))}
        testID={`search-open-${hit.doc.id}`}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
});
