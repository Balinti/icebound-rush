import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { createClient } from '@supabase/supabase-js';
import Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

// Helper to get current_period_end from subscription items
function getSubscriptionPeriodEnd(subscription: Stripe.Subscription): number {
  const firstItem = subscription.items.data[0];
  if (firstItem && 'current_period_end' in firstItem) {
    return (firstItem as { current_period_end: number }).current_period_end;
  }
  // Fallback: use billing cycle anchor + 30 days
  return subscription.billing_cycle_anchor + 30 * 24 * 60 * 60;
}

export async function POST(request: NextRequest) {
  if (!stripe) {
    return NextResponse.json(
      { error: 'Stripe is not configured' },
      { status: 503 }
    );
  }

  const appSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const appServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!appSupabaseUrl || !appServiceKey) {
    return NextResponse.json(
      { error: 'App database not configured' },
      { status: 503 }
    );
  }

  const supabase = createClient(appSupabaseUrl, appServiceKey);

  try {
    const body = await request.text();
    let event: Stripe.Event;

    // Optionally verify signature if webhook secret is configured
    if (webhookSecret) {
      const sig = request.headers.get('stripe-signature');
      if (!sig) {
        return NextResponse.json(
          { error: 'Missing stripe-signature header' },
          { status: 400 }
        );
      }

      try {
        event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
      } catch (err) {
        console.error('Webhook signature verification failed:', err);
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 400 }
        );
      }
    } else {
      // Parse without verification (development mode)
      event = JSON.parse(body) as Stripe.Event;
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.user_id;
        const customerId = session.customer as string;
        const subscriptionId = session.subscription as string;

        if (userId && subscriptionId) {
          // Get subscription details
          const subscription = await stripe.subscriptions.retrieve(subscriptionId) as Stripe.Subscription;
          const periodEnd = getSubscriptionPeriodEnd(subscription);

          await supabase.from('subscriptions').upsert(
            {
              user_id: userId,
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              status: subscription.status,
              price_id: subscription.items.data[0]?.price.id,
              current_period_end: new Date(periodEnd * 1000).toISOString(),
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id' }
          );

          // Initialize credit balance based on plan
          const priceId = subscription.items.data[0]?.price.id;
          const plusPriceId = process.env.NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID;
          const proPriceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;

          let credits = 0;
          if (priceId === proPriceId) credits = 50;
          else if (priceId === plusPriceId) credits = 20;

          if (credits > 0) {
            const resetAt = new Date(periodEnd * 1000).toISOString();

            await supabase.from('credit_balances').upsert(
              {
                user_id: userId,
                balance: credits,
                reset_at: resetAt,
                updated_at: new Date().toISOString(),
              },
              { onConflict: 'user_id' }
            );

            // Log the credit allocation
            await supabase.from('credit_ledger').insert({
              user_id: userId,
              delta: credits,
              reason: 'subscription_start',
              ref_type: 'subscription',
              ref_id: subscriptionId,
            });
          }
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.user_id;
        const periodEnd = getSubscriptionPeriodEnd(subscription);

        if (userId) {
          await supabase
            .from('subscriptions')
            .update({
              status: subscription.status,
              price_id: subscription.items.data[0]?.price.id,
              current_period_end: new Date(periodEnd * 1000).toISOString(),
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', userId);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const userId = subscription.metadata?.user_id;

        if (userId) {
          await supabase
            .from('subscriptions')
            .update({
              status: 'canceled',
              updated_at: new Date().toISOString(),
            })
            .eq('user_id', userId);
        }
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice;
        // In newer Stripe versions, subscription is in parent.subscription_details
        const subscriptionId = (invoice.parent?.subscription_details?.subscription ||
          (invoice as unknown as { subscription: string }).subscription) as string;

        if (subscriptionId && invoice.billing_reason === 'subscription_cycle') {
          // Subscription renewed - reset credits
          const subscription = await stripe.subscriptions.retrieve(subscriptionId) as Stripe.Subscription;
          const userId = subscription.metadata?.user_id;
          const periodEnd = getSubscriptionPeriodEnd(subscription);

          if (userId) {
            const priceId = subscription.items.data[0]?.price.id;
            const plusPriceId = process.env.NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID;
            const proPriceId = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;

            let credits = 0;
            if (priceId === proPriceId) credits = 50;
            else if (priceId === plusPriceId) credits = 20;

            if (credits > 0) {
              const resetAt = new Date(periodEnd * 1000).toISOString();

              await supabase.from('credit_balances').upsert(
                {
                  user_id: userId,
                  balance: credits,
                  reset_at: resetAt,
                  updated_at: new Date().toISOString(),
                },
                { onConflict: 'user_id' }
              );

              await supabase.from('credit_ledger').insert({
                user_id: userId,
                delta: credits,
                reason: 'subscription_renewal',
                ref_type: 'subscription',
                ref_id: subscriptionId,
              });
            }
          }
        }
        break;
      }
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}
