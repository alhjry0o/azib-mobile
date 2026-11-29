import { RequireAuth } from '@/features/auth';
import { ToolsHomeScreen } from '@/features/tools';

export default function ToolsRoute() {
  return (
    <RequireAuth>
      <ToolsHomeScreen />
    </RequireAuth>
  );
}
