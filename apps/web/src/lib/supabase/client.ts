import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Helper to check if Supabase is configured
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// Create clients only if configured (prevents build errors)
let supabaseInstance: SupabaseClient | null = null;
let supabaseAdminInstance: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  // Client for public/browser usage
  supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);

  // Server client with service role for API routes (bypasses RLS)
  supabaseAdminInstance = createClient(
    supabaseUrl,
    supabaseServiceKey || supabaseAnonKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

export const supabase = supabaseInstance;
export const supabaseAdmin = supabaseAdminInstance;

// Database types
export interface ContentRow {
  id: string;
  type: 'page' | 'post' | 'project' | 'service' | 'team-member';
  title: string;
  slug: string;
  content: Record<string, unknown>;
  metadata: Record<string, unknown> | null;
  status: 'draft' | 'published' | 'archived';
  created_at: string;
  updated_at: string;
}

// Convert database row to API response format
export function rowToContentItem(row: ContentRow) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    slug: row.slug,
    content: row.content,
    metadata: row.metadata || undefined,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
