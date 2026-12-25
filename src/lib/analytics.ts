import { supabase } from './supabase';
import type { EventType } from '../types/database';

export async function trackEvent(
  businessId: string,
  eventType: EventType,
  productId?: string
): Promise<void> {
  try {
    const { data: userData } = await supabase.auth.getUser();
    await supabase.from('business_events').insert({
      business_id: businessId,
      product_id: productId ?? null,
      event_type: eventType,
      viewer_id: userData.user?.id ?? null,
    });
  } catch (err) {
    // Non-blocking: analytics should never break the user experience
    console.debug('Event tracking skipped:', err);
  }
}
