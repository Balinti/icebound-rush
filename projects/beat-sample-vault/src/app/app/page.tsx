'use client';

import { useState, useEffect } from 'react';
import { seedAssets, Asset, getCreatorById } from '@/data/seedCatalog';
import KitCard from '@/components/KitCard';
import ProjectBuilder from '@/components/ProjectBuilder';
import ReceiptModal from '@/components/ReceiptModal';
import SoftSavePrompt from '@/components/SoftSavePrompt';
import { LocalReceipt, getLocalProjects, getLocalReceipts } from '@/lib/localStore';
import { useAuth } from '@/lib/authContext';

const MAX_KITS = 3;

export default function StudioPage() {
  const { user } = useAuth();
  const [selectedKits, setSelectedKits] = useState<Asset[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [bpmFilter, setBpmFilter] = useState<string>('');
  const [keyFilter, setKeyFilter] = useState<string>('');
  const [currentReceipt, setCurrentReceipt] = useState<LocalReceipt | null>(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [localProjectCount, setLocalProjectCount] = useState(0);
  const [localReceiptCount, setLocalReceiptCount] = useState(0);

  // Load local data counts on mount
  useEffect(() => {
    setLocalProjectCount(getLocalProjects().length);
    setLocalReceiptCount(getLocalReceipts().length);
  }, []);

  // Filter assets
  const publishedAssets = seedAssets.filter((a) => a.status === 'published');

  const filteredAssets = publishedAssets.filter((asset) => {
    const matchesSearch =
      !searchQuery ||
      asset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.tags.some((tag) =>
        tag.toLowerCase().includes(searchQuery.toLowerCase())
      ) ||
      getCreatorById(asset.creatorId)?.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesBpm =
      !bpmFilter ||
      (bpmFilter === '135-139' && asset.bpm >= 135 && asset.bpm <= 139) ||
      (bpmFilter === '140-142' && asset.bpm >= 140 && asset.bpm <= 142) ||
      (bpmFilter === '143+' && asset.bpm >= 143);

    const matchesKey = !keyFilter || asset.key === keyFilter;

    return matchesSearch && matchesBpm && matchesKey;
  });

  // Get unique keys for filter
  const uniqueKeys = [...new Set(publishedAssets.map((a) => a.key))].sort();

  const handleSelectKit = (kit: Asset) => {
    setSelectedKits((prev) => {
      const isSelected = prev.some((k) => k.id === kit.id);
      if (isSelected) {
        return prev.filter((k) => k.id !== kit.id);
      }
      if (prev.length >= MAX_KITS) {
        return prev;
      }
      return [...prev, kit];
    });
  };

  const handleRemoveKit = (kitId: string) => {
    setSelectedKits((prev) => prev.filter((k) => k.id !== kitId));
  };

  const handleClearKits = () => {
    setSelectedKits([]);
  };

  const handleReceiptGenerated = (receipt: LocalReceipt) => {
    setCurrentReceipt(receipt);
    setShowReceiptModal(true);
    setLocalProjectCount((c) => c + 1);
    setLocalReceiptCount((c) => c + 1);

    // Show save prompt after closing receipt modal (if not logged in)
    if (!user) {
      setTimeout(() => {
        setShowSavePrompt(true);
      }, 500);
    }
  };

  const handleCloseReceiptModal = () => {
    setShowReceiptModal(false);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">UK Drill Studio</h1>
          <p className="text-gray-400">
            Browse verified kits, build your release pack, and generate practice
            receipts.
          </p>
        </div>

        {/* Local Data Notice (if not logged in and has local data) */}
        {!user && (localProjectCount > 0 || localReceiptCount > 0) && (
          <div className="mb-6 bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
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
              <div>
                <p className="text-sm text-purple-200">
                  You have {localProjectCount} project(s) and {localReceiptCount}{' '}
                  receipt(s) saved locally.
                </p>
                <p className="text-xs text-purple-300/70 mt-1">
                  Sign in with Google to sync your progress to the cloud.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Kit Catalog */}
          <div className="lg:col-span-2">
            {/* Filters */}
            <div className="bg-gray-800 rounded-xl p-4 mb-6">
              <div className="grid sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    placeholder="Search kits, tags, creators..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <div>
                  <select
                    value={bpmFilter}
                    onChange={(e) => setBpmFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  >
                    <option value="">All BPM</option>
                    <option value="135-139">135-139 BPM</option>
                    <option value="140-142">140-142 BPM</option>
                    <option value="143+">143+ BPM</option>
                  </select>
                </div>
                <div>
                  <select
                    value={keyFilter}
                    onChange={(e) => setKeyFilter(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
                  >
                    <option value="">All Keys</option>
                    {uniqueKeys.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Results count */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-400">
                {filteredAssets.length} kit(s) found
              </p>
              {selectedKits.length > 0 && (
                <p className="text-sm text-purple-400">
                  {selectedKits.length}/{MAX_KITS} selected
                </p>
              )}
            </div>

            {/* Kit Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              {filteredAssets.map((kit) => (
                <KitCard
                  key={kit.id}
                  kit={kit}
                  isSelected={selectedKits.some((k) => k.id === kit.id)}
                  onSelect={() => handleSelectKit(kit)}
                  disabled={
                    selectedKits.length >= MAX_KITS &&
                    !selectedKits.some((k) => k.id === kit.id)
                  }
                />
              ))}
            </div>

            {filteredAssets.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-500">
                  No kits found matching your filters.
                </p>
              </div>
            )}
          </div>

          {/* Project Builder Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <ProjectBuilder
                selectedKits={selectedKits}
                onRemoveKit={handleRemoveKit}
                onClearKits={handleClearKits}
                onReceiptGenerated={handleReceiptGenerated}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Modal */}
      <ReceiptModal
        receipt={currentReceipt}
        isOpen={showReceiptModal}
        onClose={handleCloseReceiptModal}
      />

      {/* Soft Save Prompt */}
      <SoftSavePrompt
        isOpen={showSavePrompt && !user}
        onClose={() => setShowSavePrompt(false)}
        title="Nice! Your practice receipt is ready"
        message="Sign in with Google to save your projects and receipts to the cloud. Access them from any device."
      />
    </div>
  );
}
