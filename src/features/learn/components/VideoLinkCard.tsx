// The only openable external link in Learn. Always confirms before leaving.
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, Card, Text } from '@/components/ui';
import { useShellStore } from '@/stores';
import { useTheme } from '@/theme';
import { openVideoUrl } from '../services/video-boundary';

export interface VideoLinkCardProps {
  readonly url: string;
  readonly testID?: string;
}

export function VideoLinkCard({ url, testID }: VideoLinkCardProps) {
  const theme = useTheme();
  const { t } = useTranslation();
  const openDialog = useShellStore((s) => s.openDialog);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const confirm = (): void => {
    openDialog({
      title: t('learn:video.confirmTitle'),
      description: t('learn:video.confirmDescription'),
      confirmLabel: t('learn:video.confirm'),
      cancelLabel: t('common:buttons.cancel'),
      onConfirm: () => {
        void (async () => {
          setBusy(true);
          setFailed(false);
          const result = await openVideoUrl(url);
          setBusy(false);
          if (!result.ok) setFailed(true);
        })();
      },
    });
  };

  return (
    <Card style={{ gap: theme.spacing[2] }} testID={testID}>
      <Text variant="h3">{t('learn:video.title')}</Text>
      <Text variant="caption" color="secondary">
        {t('learn:video.note')}
      </Text>
      <Button
        variant="secondary"
        leftIcon="sparkles"
        loading={busy}
        label={t('learn:video.open')}
        onPress={confirm}
        testID={testID ? `${testID}-open` : undefined}
      />
      {failed ? (
        <Text
          variant="caption"
          color="accent"
          testID={testID ? `${testID}-error` : undefined}
        >
          {t('learn:video.failed')}
        </Text>
      ) : null}
    </Card>
  );
}
