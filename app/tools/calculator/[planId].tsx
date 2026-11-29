import { RequireAuth } from '@/features/auth';
import { PlanEditorScreen } from '@/features/tools';

export default function PlanEditorRoute() {
  return (
    <RequireAuth>
      <PlanEditorScreen />
    </RequireAuth>
  );
}
