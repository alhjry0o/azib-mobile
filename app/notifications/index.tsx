import { RequireAuth } from '@/features/auth';
import { NotificationCenterScreen } from '@/features/notifications';

export default function NotificationsRoute() {
  return (
    <RequireAuth>
      <NotificationCenterScreen />
    </RequireAuth>
  );
}
