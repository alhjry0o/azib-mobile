import { RequireAuth } from '@/features/auth';
import { GuideHomeScreen } from '@/features/tools';

export default function GuideRoute() {
  return (
    <RequireAuth>
      <GuideHomeScreen />
    </RequireAuth>
  );
}
