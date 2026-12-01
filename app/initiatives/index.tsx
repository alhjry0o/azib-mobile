import { RequireAuth } from '@/features/auth';
import { CharterScreen } from '@/features/initiatives';

export default function InitiativesRoute() {
  return (
    <RequireAuth>
      <CharterScreen />
    </RequireAuth>
  );
}
