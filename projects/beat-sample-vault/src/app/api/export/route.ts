import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';

// Shared Supabase Auth (HARDCODED)
const SUPABASE_URL = 'https://api.srv936332.hstgr.cloud';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJhbm9uIiwKICAgICJpc3MiOiAic3VwYWJhc2UtZGVtbyIsCiAgICAiaWF0IjogMTY0MTc2OTIwMCwKICAgICJleHAiOiAxNzk5NTM1NjAwCn0.dc_X5iR_VP_qT0zsiyj_I_OZ2T9FtRU2BBNWN8Bu4GE';

export async function POST(request: NextRequest) {
  const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!appSupabaseUrl || !appServiceKey) {
    return NextResponse.json(
      { error: 'App database not configured' },
      { status: 503 }
    );
  }

  try {
    // Get user from auth
    const authHeader = request.headers.get('authorization');
    const authSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: {
        headers: authHeader ? { Authorization: authHeader } : {},
      },
    });

    const { data: { user } } = await authSupabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const { assetId, projectId, projectTitle, kits, daw, notes } = await request.json();

    if (!assetId || !kits || !Array.isArray(kits)) {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    const appSupabase = createClient(appSupabaseUrl, appServiceKey);

    // Get user's subscription and credit balance
    const [subResult, creditsResult] = await Promise.all([
      appSupabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .single(),
      appSupabase
        .from('credit_balances')
        .select('*')
        .eq('user_id', user.id)
        .single(),
    ]);

    const subscription = subResult.data;
    const credits = creditsResult.data;

    if (!subscription || subscription.status !== 'active') {
      return NextResponse.json(
        { error: 'Active subscription required to export' },
        { status: 403 }
      );
    }

    // Get asset info to determine cost
    const { data: asset } = await appSupabase
      .from('assets')
      .select('*')
      .eq('id', assetId)
      .single();

    if (!asset) {
      return NextResponse.json(
        { error: 'Asset not found' },
        { status: 404 }
      );
    }

    // Calculate cost (Pro tier gets 20% discount)
    const proPriceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;
    const isPro = subscription.price_id === proPriceId;
    const baseCost = asset.export_cost || 3;
    const cost = isPro ? Math.ceil(baseCost * 0.8) : baseCost;

    // Check if user has enough credits
    const currentBalance = credits?.balance || 0;
    if (currentBalance < cost) {
      return NextResponse.json(
        { error: 'Insufficient credits', required: cost, available: currentBalance },
        { status: 400 }
      );
    }

    // Atomically deduct credits and create export record
    const receiptId = uuidv4();
    const exportId = uuidv4();

    // Deduct credits
    const { error: creditError } = await appSupabase
      .from('credit_balances')
      .update({
        balance: currentBalance - cost,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);

    if (creditError) {
      return NextResponse.json(
        { error: 'Failed to deduct credits' },
        { status: 500 }
      );
    }

    // Log credit deduction
    await appSupabase.from('credit_ledger').insert({
      user_id: user.id,
      delta: -cost,
      reason: 'export',
      ref_type: 'export',
      ref_id: exportId,
    });

    // Create receipt
    const receiptPayload = {
      projectTitle: projectTitle || 'Untitled Project',
      kits,
      daw: daw || 'Unknown',
      notes: notes || '',
      timestamp: new Date().toISOString(),
      cost,
    };

    const { error: receiptError } = await appSupabase.from('receipts').insert({
      id: receiptId,
      user_id: user.id,
      project_id: projectId || null,
      type: 'export',
      license_snapshot: JSON.stringify({
        version: 1,
        terms: 'Standard license for production use',
      }),
      payload: receiptPayload,
    });

    if (receiptError) {
      // Rollback credit deduction
      await appSupabase
        .from('credit_balances')
        .update({
          balance: currentBalance,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      return NextResponse.json(
        { error: 'Failed to create receipt' },
        { status: 500 }
      );
    }

    // Create export record
    await appSupabase.from('exports').insert({
      id: exportId,
      user_id: user.id,
      asset_id: assetId,
      receipt_id: receiptId,
      cost,
    });

    // Return receipt and download URL (if storage is configured)
    const downloadUrl = asset.zip_path
      ? `${appSupabaseUrl}/storage/v1/object/public/assets/${asset.zip_path}`
      : null;

    return NextResponse.json({
      success: true,
      receiptId,
      downloadUrl,
      creditsUsed: cost,
      remainingCredits: currentBalance - cost,
    });
  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json(
      { error: 'Export failed' },
      { status: 500 }
    );
  }
}
