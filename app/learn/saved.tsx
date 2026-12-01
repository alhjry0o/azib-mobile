import { RequireAuth } from '@/features/auth';
import { SavedArticlesScreen } from '@/features/learn';

export default function LearnSavedRoute() {
  return (
    <RequireAuth>
      <SavedArticlesScreen />
    </RequireAuth>
  );
}
