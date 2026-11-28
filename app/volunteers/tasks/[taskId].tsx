import { RequireAuth } from '@/features/auth';
import { VolunteerTaskScreen } from '@/features/volunteers';

export default function VolunteerTaskRoute() {
  return (
    <RequireAuth>
      <VolunteerTaskScreen />
    </RequireAuth>
  );
}
