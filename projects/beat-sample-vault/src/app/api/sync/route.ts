import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Shared Supabase Auth (HARDCODED)
const SUPABASE_URL = 'https://api.srv936332.hstgr.cloud';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyAgCiAgICAicm9sZSI6ICJhbm9uIiwKICAgICJpc3MiOiAic3VwYWJhc2UtZGVtbyIsCiAgICAiaWF0IjogMTY0MTc2OTIwMCwKICAgICJleHAiOiAxNzk5NTM1NjAwCn0.dc_X5iR_VP_qT0zsiyj_I_OZ2T9FtRU2BBNWN8Bu4GE';

interface LocalProject {
  id: string;
  title: string;
  daw: string;
  notes: string;
  kitIds: string[];
  createdAt: string;
  updatedAt: string;
}

interface LocalReceipt {
  id: string;
  projectId: string;
  type: string;
  payload: {
    projectTitle: string;
    kits: Array<{ id: string; title: string; creator: string }>;
    daw: string;
    notes: string;
    timestamp: string;
  };
  createdAt: string;
}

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

    const { projects, receipts } = await request.json();

    const appSupabase = createClient(appSupabaseUrl, appServiceKey);

    // Sync projects (idempotent - use upsert)
    if (projects && Array.isArray(projects) && projects.length > 0) {
      const projectsToSync = projects.map((p: LocalProject) => ({
        id: p.id,
        user_id: user.id,
        title: p.title,
        daw: p.daw,
        notes: p.notes,
        kit_ids: p.kitIds,
        created_at: p.createdAt,
        updated_at: p.updatedAt,
      }));

      const { error: projectError } = await appSupabase
        .from('projects')
        .upsert(projectsToSync, { onConflict: 'id' });

      if (projectError) {
        console.error('Project sync error:', projectError);
      }
    }

    // Sync practice receipts (idempotent - use upsert)
    if (receipts && Array.isArray(receipts) && receipts.length > 0) {
      const receiptsToSync = receipts
        .filter((r: LocalReceipt) => r.type === 'practice') // Only sync practice receipts
        .map((r: LocalReceipt) => ({
          id: r.id,
          user_id: user.id,
          project_id: r.projectId,
          type: r.type,
          payload: r.payload,
          created_at: r.createdAt,
        }));

      if (receiptsToSync.length > 0) {
        const { error: receiptError } = await appSupabase
          .from('receipts')
          .upsert(receiptsToSync, { onConflict: 'id' });

        if (receiptError) {
          console.error('Receipt sync error:', receiptError);
        }
      }
    }

    // Also ensure user profile exists
    await appSupabase.from('profiles').upsert(
      {
        id: user.id,
        email: user.email,
        created_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );

    return NextResponse.json({
      success: true,
      synced: {
        projects: projects?.length || 0,
        receipts: receipts?.filter((r: LocalReceipt) => r.type === 'practice')?.length || 0,
      },
    });
  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json(
      { error: 'Sync failed' },
      { status: 500 }
    );
  }
}
