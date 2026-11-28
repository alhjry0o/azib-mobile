import { RequireAuth } from '@/features/auth';
import { VolunteerRegisterScreen } from '@/features/volunteers';

export default function VolunteerRegisterRoute() {
  return (
    <RequireAuth>
      <VolunteerRegisterScreen />
    </RequireAuth>
  );
}
