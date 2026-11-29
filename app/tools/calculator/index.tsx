import { RequireAuth } from '@/features/auth';
import { PlansScreen } from '@/features/tools';

export default function CalculatorRoute() {
  return (
    <RequireAuth>
      <PlansScreen />
    </RequireAuth>
  );
}
