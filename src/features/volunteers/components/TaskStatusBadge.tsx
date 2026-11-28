// Display-only unification: the two domains keep their own label namespaces.
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeVariant } from '@/components/ui';
import type { TaskSource } from '../state/task-view';

const VARIANTS: Readonly<Record<string, BadgeVariant>> = {
  assigned: 'pending',
  accepted: 'success',
  submitted: 'pending',
  declined: 'neutral',
  completed: 'info',
  reviewed: 'verified',
  cancelled: 'neutral',
  rejected: 'danger',
};

export interface TaskStatusBadgeProps {
  readonly source: TaskSource;
  readonly status: string;
  readonly testID?: string;
}

export function TaskStatusBadge({ source, status, testID }: TaskStatusBadgeProps) {
  const { t } = useTranslation();
  const key =
    source === 'volunteer'
      ? `marketplace:volunteers.status.${status}`
      : `marketplace:ambassador.taskStatus.${status}`;
  return (
    <Badge
      variant={VARIANTS[status] ?? 'neutral'}
      size="sm"
      label={t(key)}
      testID={testID}
    />
  );
}
