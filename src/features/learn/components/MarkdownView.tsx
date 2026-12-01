// Text-only renderer. NO WebView, NO dangerouslySetInnerHTML, NO HTML output.
// Comfortable reading: lineHeight = fontSize × 1.75 and letterSpacing 0.
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui';
import { useDirection } from '@/hooks';
import { useTheme } from '@/theme';
import { parseInline, parseMarkdown, type InlineSpan } from '../state/markdown';

const LINE_RATIO = 1.75;
const BODY_SIZE = 16;
const HEADING_SIZES: Readonly<Record<1 | 2 | 3, number>> = { 1: 22, 2: 19, 3: 17 };

function lineHeightFor(size: number): number {
  return Math.round(size * LINE_RATIO);
}

export interface MarkdownViewProps {
  readonly markdown: string;
  readonly testID?: string;
}

export function MarkdownView({ markdown, testID }: MarkdownViewProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const { isRTL } = useDirection();
  const blocks = useMemo(() => parseMarkdown(markdown), [markdown]);

  const align = isRTL ? ('right' as const) : ('left' as const);
  const bodyStyle = {
    fontSize: BODY_SIZE,
    lineHeight: lineHeightFor(BODY_SIZE),
    letterSpacing: 0,
    textAlign: align,
    color: theme.colors.text.primary,
  };

  const renderSpans = (spans: readonly InlineSpan[], keyPrefix: string) =>
    spans.map((span, index) => {
      const key = `${keyPrefix}-${index}`;
      // Body links are shown as plain text with their URL. Only video links
      // are openable, and they always require confirmation.
      if (span.href !== null) {
        return (
          <Text key={key} variant="body" color="secondary" style={bodyStyle}>
            {`${span.text} (${span.href})`}
          </Text>
        );
      }
      return (
        <Text
          key={key}
          variant="body"
          style={[
            bodyStyle,
            span.bold ? styles.bold : null,
            span.italic ? styles.italic : null,
          ]}
        >
          {span.text}
        </Text>
      );
    });

  if (blocks.length === 0) {
    return (
      <Text variant="body" color="secondary" testID={testID ? `${testID}-empty` : undefined}>
        {t('learn:article.emptyBody')}
      </Text>
    );
  }

  return (
    <View style={{ gap: theme.spacing[3] }} testID={testID}>
      {blocks.map((block, index) => {
        const key = `block-${index}`;
        if (block.kind === 'heading') {
          const size = HEADING_SIZES[block.level];
          return (
            <Text
              key={key}
              variant="body"
              style={[
                bodyStyle,
                styles.bold,
                { fontSize: size, lineHeight: lineHeightFor(size) },
              ]}
              testID={testID ? `${testID}-heading-${index}` : undefined}
            >
              {block.text}
            </Text>
          );
        }
        if (block.kind === 'quote') {
          return (
            <View
              key={key}
              style={[
                styles.quote,
                {
                  borderStartColor: theme.colors.accent.fill,
                  paddingStart: theme.spacing[3],
                },
              ]}
            >
              <Text variant="body" color="secondary" style={bodyStyle}>
                {block.text}
              </Text>
            </View>
          );
        }
        if (block.kind === 'list') {
          return (
            <View key={key} style={{ gap: theme.spacing[1] }}>
              {block.items.map((item, itemIndex) => (
                <View key={`${key}-${itemIndex}`} style={styles.listRow}>
                  <Text variant="body" color="secondary" style={bodyStyle}>
                    {block.ordered ? `${itemIndex + 1}.` : '•'}
                  </Text>
                  <View style={styles.grow}>
                    <Text variant="body" style={bodyStyle}>
                      {item}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          );
        }
        return (
          <View key={key} style={styles.paragraph}>
            {renderSpans(parseInline(block.text), key)}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700' },
  italic: { fontStyle: 'italic' },
  quote: { borderStartWidth: 3 },
  listRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  paragraph: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start' },
  grow: { flex: 1 },
});
