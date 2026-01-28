'use client';

import { useState } from 'react';
import { Asset, getCreatorById, dawOptions } from '@/data/seedCatalog';
import { saveLocalProject, saveLocalReceipt, LocalReceipt } from '@/lib/localStore';
import AudioPreviewPlayer from './AudioPreviewPlayer';

interface ProjectBuilderProps {
  selectedKits: Asset[];
  onRemoveKit: (kitId: string) => void;
  onClearKits: () => void;
  onReceiptGenerated: (receipt: LocalReceipt) => void;
}

export default function ProjectBuilder({
  selectedKits,
  onRemoveKit,
  onClearKits,
  onReceiptGenerated,
}: ProjectBuilderProps) {
  const [title, setTitle] = useState('');
  const [daw, setDaw] = useState('');
  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const canGenerate = selectedKits.length >= 1 && title.trim() && daw;

  const handleGenerateReceipt = async () => {
    if (!canGenerate) return;

    setIsGenerating(true);

    // Save project locally
    const project = saveLocalProject({
      title: title.trim(),
      daw,
      notes: notes.trim(),
      kitIds: selectedKits.map((k) => k.id),
    });

    // Generate practice receipt
    const receipt = saveLocalReceipt({
      projectId: project.id,
      type: 'practice',
      payload: {
        projectTitle: project.title,
        kits: selectedKits.map((k) => ({
          id: k.id,
          title: k.title,
          creator: getCreatorById(k.creatorId)?.name || 'Unknown',
        })),
        daw: project.daw,
        notes: project.notes,
        timestamp: new Date().toISOString(),
      },
    });

    // Simulate a brief processing time
    await new Promise((resolve) => setTimeout(resolve, 500));

    setIsGenerating(false);
    onReceiptGenerated(receipt);

    // Reset form
    setTitle('');
    setDaw('');
    setNotes('');
    onClearKits();
  };

  if (selectedKits.length === 0) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 border-dashed rounded-xl p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-700/50 flex items-center justify-center">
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
              d="M12 6v6m0 0v6m0-6h6m-6 0H6"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-300 mb-2">
          Start Building Your Release Pack
        </h3>
        <p className="text-gray-500 text-sm">
          Select 1-3 kits from the catalog to create your project
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Release Pack Builder</h3>
        <span className="text-sm text-gray-400">
          {selectedKits.length}/3 kits selected
        </span>
      </div>

      {/* Selected Kits */}
      <div className="space-y-3 mb-6">
        {selectedKits.map((kit) => {
          const creator = getCreatorById(kit.creatorId);
          return (
            <div
              key={kit.id}
              className="bg-gray-700/50 rounded-lg p-4 flex items-start gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium truncate">{kit.title}</span>
                  {creator?.verified && (
                    <svg
                      className="w-4 h-4 text-blue-400 flex-shrink-0"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <div className="text-sm text-gray-400 mb-2">
                  by {creator?.name || 'Unknown'} · {kit.bpm} BPM · {kit.key}
                </div>
                <AudioPreviewPlayer
                  previewUrl={kit.previewUrl}
                  title={kit.title}
                  compact
                />
              </div>
              <button
                onClick={() => onRemoveKit(kit.id)}
                className="p-2 text-gray-400 hover:text-red-400 transition-colors"
                title="Remove kit"
              >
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          );
        })}
      </div>

      {/* Project Details Form */}
      <div className="space-y-4 mb-6">
        <div>
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            Track Title *
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., My UK Drill Track"
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="daw"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            DAW *
          </label>
          <select
            id="daw"
            value={daw}
            onChange={(e) => setDaw(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 transition-colors"
          >
            <option value="">Select your DAW</option>
            {dawOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="notes"
            className="block text-sm font-medium text-gray-300 mb-2"
          >
            Notes (optional)
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add any notes about your project..."
            rows={3}
            className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:border-purple-500 transition-colors resize-none"
          />
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerateReceipt}
        disabled={!canGenerate || isGenerating}
        className={`w-full py-3 rounded-lg font-medium transition-all ${
          canGenerate && !isGenerating
            ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500'
            : 'bg-gray-700 text-gray-500 cursor-not-allowed'
        }`}
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="w-5 h-5 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Generating Receipt...
          </span>
        ) : (
          'Generate Practice Receipt'
        )}
      </button>

      <p className="text-xs text-gray-500 text-center mt-3">
        Practice receipts are stored locally. Sign in to save your progress to
        the cloud.
      </p>
    </div>
  );
}
