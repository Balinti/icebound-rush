'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SupabaseClient, createClient } from '@supabase/supabase-js';

// Shared Supabase Auth (HARDCODED)
const SUPABASE_URL = 'https://api.srv936332.hstgr.cloud';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJhbm9uIiwKICAgICJpc3MiOiAic3VwYWJhc2UtZGVtbyIsCiAgICAiaWF0IjogMTY0MTc2OTIwMCwKICAgICJleHAiOiAxNzk5NTM1NjAwCn0.dc_X5iR_VP_qT0zsiyj_I_OZ2T9FtRU2BBNWN8Bu4GE';
const APP_SLUG = 'beat-sample-vault';

interface User {
  id: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Track user login to shared auth DB
async function trackUserLogin(supabase: SupabaseClient, user: User) {
  try {
    const { error } = await supabase
      .from('user_tracking')
      .upsert(
        {
          user_id: user.id,
          email: user.email,
          app_slug: APP_SLUG,
          login_count: 1,
          last_login: new Date().toISOString(),
        },
        {
          onConflict: 'user_id,app_slug',
        }
      );

    if (error) {
      // Try increment approach if upsert fails
      const { data: existing } = await supabase
        .from('user_tracking')
        .select('login_count')
        .eq('user_id', user.id)
        .eq('app_slug', APP_SLUG)
        .single();

      if (existing) {
        const loginCount = (existing as { login_count?: number }).login_count || 0;
        await supabase
          .from('user_tracking')
          .update({
            login_count: loginCount + 1,
            last_login: new Date().toISOString(),
          })
          .eq('user_id', user.id)
          .eq('app_slug', APP_SLUG);
      } else {
        await supabase.from('user_tracking').insert({
          user_id: user.id,
          email: user.email,
          app_slug: APP_SLUG,
          login_count: 1,
          last_login: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    console.error('Failed to track user login:', err);
    // Non-blocking - don't fail auth if tracking fails
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [supabase, setSupabase] = useState<SupabaseClient | null>(null);

  useEffect(() => {
    // Create Supabase client
    const client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    setSupabase(client);

    // Check for existing session
    const initAuth = async () => {
      const { data: { session } } = await client.auth.getSession();
      if (session?.user) {
        const userData = {
          id: session.user.id,
          email: session.user.email || '',
        };
        setUser(userData);
        trackUserLogin(client, userData);
      }
      setLoading(false);
    };

    initAuth();

    // Listen for auth changes
    const { data: { subscription } } = client.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const userData = {
            id: session.user.id,
            email: session.user.email || '',
          };
          setUser(userData);
          trackUserLogin(client, userData);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    if (!supabase) return;

    const redirectUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/auth/callback`
      : process.env.NEXT_PUBLIC_APP_URL
        ? `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`
        : 'https://beat-sample-vault.vercel.app/auth/callback';

    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
      },
    });
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
