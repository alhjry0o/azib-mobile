import { RequireAuth } from '@/features/auth';
import { NotificationPreferencesScreen } from '@/features/notifications';

export default function NotificationPreferencesRoute() {
  return (
    <RequireAuth>
      <NotificationPreferencesScreen />
    </RequireAuth>
  );
}
