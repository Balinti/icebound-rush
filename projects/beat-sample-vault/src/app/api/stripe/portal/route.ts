import { NextRequest, NextResponse } from 'next/server';
import { stripe, hasStripe } from '@/lib/stripe';
import { createClient } from '@supabase/supabase-js';

// Shared Supabase Auth (HARDCODED)
const SUPABASE_URL = 'https://api.srv936332.hstgr.cloud';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJhbm9uIiwKICAgICJpc3MiOiAic3VwYWJhc2UtZGVtbyIsCiAgICAiaWF0IjogMTY0MTc2OTIwMCwKICAgICJleHAiOiAxNzk5NTM1NjAwCn0.dc_X5iR_VP_qT0zsiyj_I_OZ2T9FtRU2BBNWN8Bu4GE';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://beat-sample-vault.vercel.app';

export async function POST(request: NextRequest) {
  if (!hasStripe() || !stripe) {
    return NextResponse.json(
      { error: 'Stripe is not configured' },
      { status: 503 }
    );
  }

  try {
    // Get user from auth
    const authHeader = request.headers.get('authorization');
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: {
        headers: authHeader ? { Authorization: authHeader } : {},
      },
    });

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Get customer ID from app database
    const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const appServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!appSupabaseUrl || !appServiceKey) {
      return NextResponse.json(
        { error: 'App database not configured' },
        { status: 503 }
      );
    }

    const appSupabase = createClient(appSupabaseUrl, appServiceKey);
    const { data: subscription } = await appSupabase
      .from('subscriptions')
      .select('stripe_customer_id')
      .eq('user_id', user.id)
      .single();

    if (!subscription?.stripe_customer_id) {
      return NextResponse.json(
        { error: 'No subscription found' },
        { status: 404 }
      );
    }

    // Create portal session
    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripe_customer_id,
      return_url: `${APP_URL}/account`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Portal error:', error);
    return NextResponse.json(
      { error: 'Failed to create portal session' },
      { status: 500 }
    );
  }
}
