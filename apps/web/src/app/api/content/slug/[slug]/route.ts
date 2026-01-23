import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, rowToContentItem, ContentRow, isSupabaseConfigured } from '@/lib/supabase/client';

interface RouteParams {
  params: Promise<{ slug: string }>;
}

// GET /api/content/slug/:slug - Get content by slug
export async function GET(request: NextRequest, { params }: RouteParams) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const { slug } = await params;
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    let query = supabaseAdmin.from('content').select('*').eq('slug', slug);

    if (type) {
      query = query.eq('type', type);
    }

    const { data, error } = await query.limit(1).single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Content not found' },
          { status: 404 }
        );
      }
      console.error('Supabase error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: rowToContentItem(data as ContentRow),
    });
  } catch (error) {
    console.error('GET /api/content/slug/:slug error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
