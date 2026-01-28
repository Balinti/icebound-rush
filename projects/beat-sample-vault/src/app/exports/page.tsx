'use client';

import { useAuth } from '@/lib/authContext';
import { useEffect, useState } from 'react';
import { getLocalReceipts, getLocalProjects, LocalReceipt, LocalProject } from '@/lib/localStore';
import Link from 'next/link';

interface ReceiptPayload {
  projectTitle: string;
  kits: Array<{ id: string; title: string; creator: string }>;
  daw: string;
  timestamp: string;
}

interface ServerReceipt {
  id: string;
  type: string;
  payload: ReceiptPayload;
  created_at: string;
}

interface ServerProject {
  id: string;
  title: string;
  daw: string;
  notes: string;
  kit_ids: string[];
  created_at: string;
}

// Unified display type
interface DisplayReceipt {
  id: string;
  type: string;
  payload: ReceiptPayload;
  createdAt: string;
}

interface DisplayProject {
  id: string;
  title: string;
  daw: string;
  notes: string;
  kitIds: string[];
  createdAt: string;
}

export default function ExportsPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const [activeTab, setActiveTab] = useState<'receipts' | 'projects'>('receipts');
  const [localReceipts, setLocalReceipts] = useState<LocalReceipt[]>([]);
  const [localProjects, setLocalProjects] = useState<LocalProject[]>([]);
  const [serverReceipts, setServerReceipts] = useState<ServerReceipt[]>([]);
  const [serverProjects, setServerProjects] = useState<ServerProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Load local data on mount
  useEffect(() => {
    setLocalReceipts(getLocalReceipts());
    setLocalProjects(getLocalProjects());
  }, []);

  // Fetch server data when user is authenticated
  useEffect(() => {
    if (user) {
      fetchServerData();
    }
  }, [user]);

  const fetchServerData = async () => {
    setLoading(true);
    try {
      const [receiptsRes, projectsRes] = await Promise.all([
        fetch('/api/receipts'),
        fetch('/api/projects'),
      ]);

      if (receiptsRes.ok) {
        const data = await receiptsRes.json();
        setServerReceipts(data.receipts || []);
      }

      if (projectsRes.ok) {
        const data = await projectsRes.json();
        setServerProjects(data.projects || []);
      }
    } catch {
      console.error('Failed to fetch server data');
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    if (!user) return;

    setSyncing(true);
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projects: localProjects,
          receipts: localReceipts,
        }),
      });

      if (res.ok) {
        // Refresh server data
        await fetchServerData();
        // Clear local data after successful sync
        setLocalReceipts([]);
        setLocalProjects([]);
        alert('Successfully synced your local data to the cloud!');
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to sync data');
      }
    } catch {
      alert('Failed to sync data');
    } finally {
      setSyncing(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const hasLocalData = localReceipts.length > 0 || localProjects.length > 0;

  // Convert to unified display types
  const receipts: DisplayReceipt[] = user
    ? serverReceipts.map((r) => ({
        id: r.id,
        type: r.type,
        payload: r.payload,
        createdAt: r.created_at,
      }))
    : localReceipts.map((r) => ({
        id: r.id,
        type: r.type,
        payload: r.payload,
        createdAt: r.createdAt,
      }));

  const projects: DisplayProject[] = user
    ? serverProjects.map((p) => ({
        id: p.id,
        title: p.title,
        daw: p.daw,
        notes: p.notes,
        kitIds: p.kit_ids,
        createdAt: p.created_at,
      }))
    : localProjects.map((p) => ({
        id: p.id,
        title: p.title,
        daw: p.daw,
        notes: p.notes,
        kitIds: p.kitIds,
        createdAt: p.createdAt,
      }));

  return (
    <div className="min-h-[calc(100vh-4rem)] py-16 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">My Exports</h1>
            <p className="text-gray-400 mt-1">
              {user ? 'Your projects and receipts' : 'Your local projects and receipts'}
            </p>
          </div>

          {/* Sync Button (shown when user is logged in and has local data) */}
          {user && hasLocalData && (
            <button
              onClick={handleSync}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-lg font-medium transition-colors"
            >
              {syncing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4"
                    />
                  </svg>
                  Sync Local Data
                </>
              )}
            </button>
          )}
        </div>

        {/* Sign in prompt for anonymous users with local data */}
        {!user && hasLocalData && (
          <div className="mb-6 bg-purple-500/10 border border-purple-500/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <svg
                className="w-5 h-5 text-purple-400 flex-shrink-0 mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <div className="flex-1">
                <p className="text-sm text-purple-200">
                  Your data is stored locally in this browser.
                </p>
                <p className="text-xs text-purple-300/70 mt-1 mb-3">
                  Sign in to sync your projects and receipts to the cloud.
                </p>
                <button
                  onClick={signInWithGoogle}
                  className="flex items-center gap-2 px-4 py-2 bg-white text-gray-800 rounded-lg font-medium text-sm hover:bg-gray-100 transition-colors"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="currentColor"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="currentColor"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Sign in with Google
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-gray-800 rounded-xl mb-6">
          <button
            onClick={() => setActiveTab('receipts')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              activeTab === 'receipts'
                ? 'bg-gray-700 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Receipts ({receipts.length})
          </button>
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
              activeTab === 'projects'
                ? 'bg-gray-700 text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Projects ({projects.length})
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : activeTab === 'receipts' ? (
          /* Receipts List */
          receipts.length > 0 ? (
            <div className="space-y-4">
              {receipts.map((receipt) => {
                const { payload, createdAt, type } = receipt;

                return (
                  <div
                    key={receipt.id}
                    className="bg-gray-800 rounded-xl p-4 hover:bg-gray-750 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium truncate">
                            {payload.projectTitle}
                          </h3>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              type === 'export'
                                ? 'bg-green-500/20 text-green-300'
                                : 'bg-yellow-500/20 text-yellow-300'
                            }`}
                          >
                            {type}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mb-2">
                          {payload.kits?.length || 0} kit(s) · {payload.daw}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(createdAt)}
                        </p>
                      </div>
                      {type === 'export' && (
                        <Link
                          href={`/receipt/${receipt.id}`}
                          className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-medium transition-colors"
                        >
                          View Receipt
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-600"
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
              <h3 className="text-lg font-medium mb-2">No receipts yet</h3>
              <p className="text-gray-400 mb-6">
                Build a release pack and generate your first receipt.
              </p>
              <Link
                href="/app"
                className="inline-flex px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-medium transition-colors"
              >
                Go to Studio
              </Link>
            </div>
          )
        ) : (
          /* Projects List */
          projects.length > 0 ? (
            <div className="space-y-4">
              {projects.map((project) => {
                const { title, daw, kitIds, createdAt } = project;

                return (
                  <div
                    key={project.id}
                    className="bg-gray-800 rounded-xl p-4 hover:bg-gray-750 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium truncate mb-1">{title}</h3>
                        <p className="text-sm text-gray-400 mb-2">
                          {kitIds?.length || 0} kit(s) · {daw}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDate(createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-800 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-gray-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium mb-2">No projects yet</h3>
              <p className="text-gray-400 mb-6">
                Start building your first release pack.
              </p>
              <Link
                href="/app"
                className="inline-flex px-6 py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-medium transition-colors"
              >
                Go to Studio
              </Link>
            </div>
          )
        )}
      </div>
    </div>
  );
}
