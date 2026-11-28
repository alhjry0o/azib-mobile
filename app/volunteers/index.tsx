import { RequireAuth } from '@/features/auth';
import { TaskBoardScreen } from '@/features/volunteers';

export default function VolunteersRoute() {
  return (
    <RequireAuth>
      <TaskBoardScreen />
    </RequireAuth>
  );
}
