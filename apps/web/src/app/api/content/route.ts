import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, rowToContentItem, ContentRow, isSupabaseConfigured } from '@/lib/supabase/client';

// GET /api/content - Get all content with optional filters
export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.' },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const status = searchParams.get('status');

    let query = supabaseAdmin.from('content').select('*');

    if (type) {
      query = query.eq('type', type);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    const items = (data as ContentRow[]).map(rowToContentItem);

    return NextResponse.json({
      success: true,
      data: items,
      count: items.length,
    });
  } catch (error) {
    console.error('GET /api/content error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/content - Create new content
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const { type, title, slug, content, metadata, status = 'draft' } = body;

    // Validate required fields
    if (!type || !title || !slug || !content) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: type, title, slug, content' },
        { status: 400 }
      );
    }

    // Generate ID in same format as DynamoDB
    const id = `${type}_${slug}_${Date.now()}`;

    const { data, error } = await supabaseAdmin
      .from('content')
      .insert({
        id,
        type,
        title,
        slug,
        content,
        metadata: metadata || {},
        status,
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { success: false, error: 'Content with this ID already exists' },
          { status: 409 }
        );
      }
      console.error('Supabase insert error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: rowToContentItem(data as ContentRow),
      message: 'Content created successfully',
    });
  } catch (error) {
    console.error('POST /api/content error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
