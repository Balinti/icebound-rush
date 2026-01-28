import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getTierFromPriceId } from '@/lib/entitlements';

// Shared Supabase Auth (HARDCODED)
const SUPABASE_URL = 'https://api.srv936332.hstgr.cloud';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJhbm9uIiwKICAgICJpc3MiOiAic3VwYWJhc2UtZGVtbyIsCiAgICAiaWF0IjogMTY0MTc2OTIwMCwKICAgICJleHAiOiAxNzk5NTM1NjAwCn0.dc_X5iR_VP_qT0zsiyj_I_OZ2T9FtRU2BBNWN8Bu4GE';

export async function GET(request: NextRequest) {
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

    const appSupabase = createClient(appSupabaseUrl, appServiceKey);

    // Get subscription and credits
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

    return NextResponse.json({
      subscription: subscription
        ? {
            status: subscription.status,
            tier: getTierFromPriceId(subscription.price_id),
            currentPeriodEnd: subscription.current_period_end,
            priceId: subscription.price_id,
          }
        : null,
      credits: credits
        ? {
            balance: credits.balance,
            resetAt: credits.reset_at,
          }
        : null,
    });
  } catch (error) {
    console.error('Account fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch account data' },
      { status: 500 }
    );
  }
}
