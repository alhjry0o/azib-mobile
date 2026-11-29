import { RequireAuth } from '@/features/auth';
import { CompareScreen } from '@/features/tools';

export default function CompareRoute() {
  return (
    <RequireAuth>
      <CompareScreen />
    </RequireAuth>
  );
}
