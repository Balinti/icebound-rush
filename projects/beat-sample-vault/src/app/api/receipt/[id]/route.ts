import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!appSupabaseUrl || !appServiceKey) {
    return NextResponse.json(
      { error: 'App database not configured' },
      { status: 503 }
    );
  }

  try {
    const supabase = createClient(appSupabaseUrl, appServiceKey);

    const { data: receipt, error } = await supabase
      .from('receipts')
      .select('id, type, payload, created_at')
      .eq('id', params.id)
      .eq('type', 'export') // Only export receipts are publicly verifiable
      .single();

    if (error || !receipt) {
      return NextResponse.json(
        { error: 'Receipt not found' },
        { status: 404 }
      );
    }

    // Return public-safe receipt data
    return NextResponse.json({
      id: receipt.id,
      type: receipt.type,
      payload: receipt.payload,
      created_at: receipt.created_at,
      verified: true,
    });
  } catch (error) {
    console.error('Receipt fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch receipt' },
      { status: 500 }
    );
  }
}
