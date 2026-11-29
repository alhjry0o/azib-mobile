// The estimate warning is permanent on every calculator surface (HRD P14 §4).
import { useTranslation } from 'react-i18next';
import { Banner } from '@/components/ui';

export interface EstimateNoticeProps {
  readonly testID?: string;
}

export function EstimateNotice({ testID = 'tools-estimate-notice' }: EstimateNoticeProps) {
  const { t } = useTranslation();
  return <Banner variant="warning" message={t('tools:estimate.banner')} testID={testID} />;
}
