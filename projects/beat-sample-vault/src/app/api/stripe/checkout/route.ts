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
    const { priceId } = await request.json();

    if (!priceId) {
      return NextResponse.json(
        { error: 'Price ID is required' },
        { status: 400 }
      );
    }

    // Get user from auth header/cookie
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

    // Check if user already has a Stripe customer ID
    const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const appServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    let customerId: string | undefined;

    if (appSupabaseUrl && appServiceKey) {
      const appSupabase = createClient(appSupabaseUrl, appServiceKey);
      const { data: subscription } = await appSupabase
        .from('subscriptions')
        .select('stripe_customer_id')
        .eq('user_id', user.id)
        .single();

      if (subscription?.stripe_customer_id) {
        customerId = subscription.stripe_customer_id;
      }
    }

    // Create or retrieve customer
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          user_id: user.id,
          app_name: 'beat-sample-vault',
        },
      });
      customerId = customer.id;
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${APP_URL}/account?success=true`,
      cancel_url: `${APP_URL}/pricing?canceled=true`,
      metadata: {
        app_name: 'beat-sample-vault',
        user_id: user.id,
      },
      subscription_data: {
        metadata: {
          app_name: 'beat-sample-vault',
          user_id: user.id,
        },
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
