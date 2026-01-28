export interface Entitlements {
  tier: 'free' | 'plus' | 'pro';
  creditsPerMonth: number;
  currentCredits: number;
  canExport: boolean;
  canDownload: boolean;
  exportCostMultiplier: number;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  status: string;
  price_id: string | null;
  current_period_end: string | null;
}

export interface CreditBalance {
  user_id: string;
  balance: number;
  reset_at: string;
}

const PLUS_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_PLUS_PRICE_ID;
const PRO_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID;

export function getTierFromPriceId(priceId: string | null): 'free' | 'plus' | 'pro' {
  if (!priceId) return 'free';
  if (priceId === PRO_PRICE_ID) return 'pro';
  if (priceId === PLUS_PRICE_ID) return 'plus';
  return 'free';
}

export function getCreditsForTier(tier: 'free' | 'plus' | 'pro'): number {
  switch (tier) {
    case 'pro':
      return 50;
    case 'plus':
      return 20;
    default:
      return 0;
  }
}

export function computeEntitlements(
  subscription: Subscription | null,
  creditBalance: CreditBalance | null
): Entitlements {
  const tier = subscription?.status === 'active'
    ? getTierFromPriceId(subscription.price_id)
    : 'free';

  const creditsPerMonth = getCreditsForTier(tier);
  const currentCredits = creditBalance?.balance ?? 0;

  return {
    tier,
    creditsPerMonth,
    currentCredits,
    canExport: tier !== 'free' && currentCredits > 0,
    canDownload: tier !== 'free',
    exportCostMultiplier: tier === 'pro' ? 0.8 : 1, // Pro gets 20% discount on credits
  };
}

export function hasStripeConfig(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  );
}

export function hasPriceIds(): boolean {
  return Boolean(PLUS_PRICE_ID || PRO_PRICE_ID);
}

export function getAvailablePlans() {
  const plans = [];

  if (PLUS_PRICE_ID) {
    plans.push({
      id: 'plus',
      name: 'Plus',
      priceId: PLUS_PRICE_ID,
      price: '$9.99/mo',
      credits: 20,
      features: [
        '20 export credits/month',
        'Clean downloads (no watermark)',
        'Cloud sync for projects',
        'License receipts for each export',
      ],
    });
  }

  if (PRO_PRICE_ID) {
    plans.push({
      id: 'pro',
      name: 'Pro',
      priceId: PRO_PRICE_ID,
      price: '$19.99/mo',
      credits: 50,
      features: [
        '50 export credits/month',
        '20% credit discount on all exports',
        'Priority support',
        'Early access to new kits',
        'All Plus features',
      ],
    });
  }

  return plans;
}
