import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://ysexqblpdgscmpjtynev.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlzZXhxYmxwZGdzY21wanR5bmV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk0NTQ1MDgsImV4cCI6MjA5NTAzMDUwOH0.sgJ62Rz8J8Z5rLomzpbHZ8uJ8WYAG77eng1a2-xZpN8';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function getGeminiApiKey(): Promise<string | null> {
  try {
    const { data, error } = await supabase
      .from('config')
      .select('value')
      .eq('key', 'gemini_api_key')
      .single();

    if (error) {
      console.error('[SUPABASE_ERROR] Failed to fetch Gemini API Key:', error.code, error.message);
      return null;
    }

    return data?.value || null;
  } catch (err) {
    console.error('[SUPABASE_ERROR] Unexpected error fetching Gemini API Key:', err);
    return null;
  }
}

export interface AIRoute {
  id: string;
  api_key: string;
  model_name: string;
}

export async function getAvailableRoute(): Promise<AIRoute | null> {
  try {
    const { data, error } = await supabase.rpc('get_available_route');
    if (error) {
      console.error('[SUPABASE_ERROR] Failed to fetch route:', error);
      return null;
    }
    if (data && data.length > 0) {
      return data[0] as AIRoute;
    }
    return null;
  } catch (err) {
    console.error('[SUPABASE_ERROR] Unexpected error fetching route:', err);
    return null;
  }
}

export async function markRouteExhausted(routeId: string): Promise<void> {
  try {
    const { error } = await supabase.rpc('mark_route_exhausted', { route_id: routeId });
    if (error) {
      console.error('[SUPABASE_ERROR] Failed to mark route exhausted:', error);
    }
  } catch (err) {
    console.error('[SUPABASE_ERROR] Unexpected error marking route exhausted:', err);
  }
}

export async function markRouteUsed(routeId: string): Promise<void> {
  try {
    const { error } = await supabase.rpc('mark_route_used', { route_id: routeId });
    if (error) {
      console.error('[SUPABASE_ERROR] Failed to mark route used:', error);
    }
  } catch (err) {
    console.error('[SUPABASE_ERROR] Unexpected error marking route used:', err);
  }
}
