// postgres_changes with wait:true — SUBSCRIBED can otherwise fire before the
// server confirms the subscription (realtime-js .d.ts). A table that is not in
// supabase_realtime is REFUSED here instead of failing at join time.
import { logger } from '@/core/logger';
import type { SupabaseClient } from './client';

/** The 32 published layer-1 tables (backend 0026 + 0042). */
export const PUBLISHED_TABLES: readonly string[] = Object.freeze([
  'locations', 'profiles', 'user_roles', 'consents', 'assistance_programs',
  'assistance_applications', 'application_documents', 'donations', 'disbursements',
  'notifications', 'saved_items', 'partner_offers', 'donated_items', 'item_requests',
  'souk_messages', 'job_opportunities', 'job_applications', 'volunteer_tasks',
  'group_weddings', 'wedding_participants', 'wedding_join_requests',
  'wedding_invitations', 'wedding_polls', 'wedding_votes', 'wedding_budgets',
  'wedding_budget_items', 'wedding_shares', 'wedding_agreements',
  'wedding_service_requests', 'wedding_messages', 'budget_plans', 'checklists',
]);

export function isPublished(table: string): boolean {
  return PUBLISHED_TABLES.includes(table);
}

/**
 * Returns a SYNCHRONOUS unsubscribe (the repository contracts are sync), while
 * the channel itself is torn down whenever it becomes ready.
 */
export function subscribeToTable(
  client: SupabaseClient,
  table: string,
  filter: string,
  onChange: () => void,
): () => void {
  if (!isPublished(table)) {
    logger.warn('realtime: table is not published; subscription refused', { table });
    return () => {};
  }
  const channel = client.channel(`azib:${table}:${filter}`, {
    config: { postgres_changes_options: { wait: true } },
  });
  channel.on(
    'postgres_changes',
    { event: '*', schema: 'public', table, filter },
    () => { onChange(); },
  );
  let closed = false;
  void channel.subscribe();
  return () => {
    if (closed) return;
    closed = true;
    void client.removeChannel(channel);
  };
}
