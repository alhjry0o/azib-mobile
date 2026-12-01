// Permanent honesty labels (HRD P15 §3): demo content, and explicitly NOT
// religious or legal guidance. Real publication is gated on human review.
import { useTranslation } from 'react-i18next';
import { Badge, Banner } from '@/components/ui';

export interface ContentNoticeProps {
  readonly testID?: string;
}

export function ContentNotice({ testID = 'learn-content-notice' }: ContentNoticeProps) {
  const { t } = useTranslation();
  return (
    <>
      <Badge variant="demo" size="sm" label={t('learn:notice.demo')} testID={`${testID}-demo`} />
      <Banner
        variant="warning"
        message={t('learn:notice.notGuidance')}
        testID={`${testID}-not-guidance`}
      />
    </>
  );
}
