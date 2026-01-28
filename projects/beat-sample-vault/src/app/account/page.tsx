'use client';

import { useAuth } from '@/lib/authContext';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface AccountData {
  subscription: {
    status: string;
    tier: string;
    currentPeriodEnd: string | null;
    priceId: string | null;
  } | null;
  credits: {
    balance: number;
    resetAt: string | null;
  } | null;
}

export default function AccountPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const [accountData, setAccountData] = useState<AccountData | null>(null);
  const [loading, setLoading] = useState(false);
  const [portalLoading, setPortalLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchAccountData();
    }
  }, [user]);

  const fetchAccountData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/account');
      if (res.ok) {
        const data = await res.json();
        setAccountData(data);
      }
    } catch {
      console.error('Failed to fetch account data');
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setPortalLoading(true);
    try {
      const res = await fetch('/api/stripe/portal', {
        method: 'POST',
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || 'Failed to open customer portal');
      }
    } catch {
      alert('Failed to open customer portal');
    } finally {
      setPortalLoading(false);
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gray-800 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-gray-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-4">Sign in to view your account</h1>
          <p className="text-gray-400 mb-8">
            Access your subscription, credits, and export history.
          </p>
          <button
            onClick={signInWithGoogle}
            className="inline-flex items-center gap-3 px-6 py-3 bg-white text-gray-800 rounded-xl font-medium hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] py-16 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Account</h1>

        {/* Profile Section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Profile</h2>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-xl font-bold">
              {user.email.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium">{user.email}</p>
              <p className="text-sm text-gray-400">
                User ID: {user.id.slice(0, 8)}...
              </p>
            </div>
          </div>
        </div>

        {/* Subscription Section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Subscription</h2>

          {loading ? (
            <div className="flex items-center gap-3 text-gray-400">
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              Loading subscription data...
            </div>
          ) : accountData?.subscription ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Plan</span>
                <span className="font-medium capitalize">
                  {accountData.subscription.tier}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Status</span>
                <span
                  className={`font-medium capitalize ${
                    accountData.subscription.status === 'active'
                      ? 'text-green-400'
                      : 'text-yellow-400'
                  }`}
                >
                  {accountData.subscription.status}
                </span>
              </div>
              {accountData.subscription.currentPeriodEnd && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Renews</span>
                  <span className="font-medium">
                    {formatDate(accountData.subscription.currentPeriodEnd)}
                  </span>
                </div>
              )}

              {accountData.subscription.status === 'active' && (
                <button
                  onClick={handleManageSubscription}
                  disabled={portalLoading}
                  className="w-full mt-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-medium transition-colors"
                >
                  {portalLoading ? 'Loading...' : 'Manage Subscription'}
                </button>
              )}
            </div>
          ) : (
            <div>
              <p className="text-gray-400 mb-4">
                You&apos;re on the free plan. Upgrade to unlock export credits
                and clean downloads.
              </p>
              <Link
                href="/pricing"
                className="inline-block px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 rounded-xl font-medium transition-all"
              >
                View Plans
              </Link>
            </div>
          )}
        </div>

        {/* Credits Section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Credits</h2>

          {loading ? (
            <div className="flex items-center gap-3 text-gray-400">
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
              Loading credit data...
            </div>
          ) : accountData?.credits ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Current Balance</span>
                <span className="text-2xl font-bold text-purple-400">
                  {accountData.credits.balance}
                </span>
              </div>
              {accountData.credits.resetAt && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Resets</span>
                  <span className="font-medium">
                    {formatDate(accountData.credits.resetAt)}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-400">
              Credits are available on paid plans. Upgrade to start exporting.
            </p>
          )}
        </div>

        {/* Quick Links */}
        <div className="grid sm:grid-cols-2 gap-4">
          <Link
            href="/exports"
            className="bg-gray-800 hover:bg-gray-750 rounded-xl p-4 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-purple-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium group-hover:text-purple-300 transition-colors">
                  My Exports
                </p>
                <p className="text-sm text-gray-400">View receipts & downloads</p>
              </div>
            </div>
          </Link>

          <Link
            href="/app"
            className="bg-gray-800 hover:bg-gray-750 rounded-xl p-4 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-pink-500/20 rounded-lg flex items-center justify-center">
                <svg
                  className="w-5 h-5 text-pink-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
                  />
                </svg>
              </div>
              <div>
                <p className="font-medium group-hover:text-pink-300 transition-colors">
                  Studio
                </p>
                <p className="text-sm text-gray-400">Browse & build packs</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
