import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, rowToContentItem, ContentRow, isSupabaseConfigured } from '@/lib/supabase/client';

// POST /api/content/bulk - Bulk create content
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const { items } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Items array is required' },
        { status: 400 }
      );
    }

    // Prepare items with generated IDs
    const preparedItems = items.map((item: {
      type: string;
      slug: string;
      title: string;
      content: unknown;
      metadata?: Record<string, unknown>;
      status?: string;
    }) => ({
      id: `${item.type}_${item.slug}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: item.type,
      title: item.title,
      slug: item.slug,
      content: item.content,
      metadata: item.metadata || {},
      status: item.status || 'draft',
    }));

    const { data, error } = await supabaseAdmin
      .from('content')
      .insert(preparedItems)
      .select();

    if (error) {
      console.error('Supabase bulk insert error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    const createdItems = (data as ContentRow[]).map(rowToContentItem);

    return NextResponse.json({
      success: true,
      data: createdItems,
      message: `${createdItems.length} items created successfully`,
      total: createdItems.length,
    });
  } catch (error) {
    console.error('POST /api/content/bulk error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
