import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, rowToContentItem, ContentRow, isSupabaseConfigured } from '@/lib/supabase/client';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /api/content/:id - Get content by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const { id } = await params;

    const { data, error } = await supabaseAdmin
      .from('content')
      .select('*')
      .eq('id', id)
      .single();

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
    console.error('GET /api/content/:id error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT /api/content/:id - Update content
export async function PUT(request: NextRequest, { params }: RouteParams) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    // Remove fields that shouldn't be updated
    const { id: _, createdAt, created_at, ...updateData } = body;

    const { data, error } = await supabaseAdmin
      .from('content')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json(
          { success: false, error: 'Content not found' },
          { status: 404 }
        );
      }
      console.error('Supabase update error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: rowToContentItem(data as ContentRow),
      message: 'Content updated successfully',
    });
  } catch (error) {
    console.error('PUT /api/content/:id error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/content/:id - Delete content
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  if (!isSupabaseConfigured || !supabaseAdmin) {
    return NextResponse.json(
      { success: false, error: 'Database not configured' },
      { status: 503 }
    );
  }

  try {
    const { id } = await params;

    const { error } = await supabaseAdmin
      .from('content')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Supabase delete error:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Content deleted successfully',
    });
  } catch (error) {
    console.error('DELETE /api/content/:id error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
