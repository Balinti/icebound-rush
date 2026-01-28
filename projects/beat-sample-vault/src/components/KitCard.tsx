'use client';

import { Asset, getCreatorById } from '@/data/seedCatalog';
import AudioPreviewPlayer from './AudioPreviewPlayer';

interface KitCardProps {
  kit: Asset;
  isSelected: boolean;
  onSelect: () => void;
  disabled?: boolean;
}

export default function KitCard({
  kit,
  isSelected,
  onSelect,
  disabled = false,
}: KitCardProps) {
  const creator = getCreatorById(kit.creatorId);

  return (
    <div
      className={`bg-gray-800 rounded-xl overflow-hidden transition-all ${
        isSelected
          ? 'ring-2 ring-purple-500 shadow-lg shadow-purple-500/20'
          : 'hover:bg-gray-750'
      }`}
    >
      {/* Kit Header */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0 mr-3">
            <h3 className="font-semibold truncate">{kit.title}</h3>
            <div className="flex items-center gap-1 text-sm text-gray-400">
              <span>{creator?.name || 'Unknown'}</span>
              {creator?.verified && (
                <svg
                  className="w-4 h-4 text-blue-400"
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
          </div>
          <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded-full">
            {kit.genre}
          </span>
        </div>

        {/* Kit Meta */}
        <div className="flex flex-wrap gap-2 mb-4">
          <span className="text-xs bg-gray-700 px-2 py-1 rounded">
            {kit.bpm} BPM
          </span>
          <span className="text-xs bg-gray-700 px-2 py-1 rounded">{kit.key}</span>
          <span className="text-xs bg-gray-700 px-2 py-1 rounded">
            {kit.exportCost} credits
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-4">
          {kit.tags.slice(0, 4).map((tag) => (
            <span
              key={tag}
              className="text-xs text-gray-400 bg-gray-700/50 px-2 py-0.5 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Audio Preview */}
        <AudioPreviewPlayer previewUrl={kit.previewUrl} title={kit.title} compact />
      </div>

      {/* Action Footer */}
      <div className="px-4 py-3 bg-gray-750 border-t border-gray-700">
        <button
          onClick={onSelect}
          disabled={disabled && !isSelected}
          className={`w-full py-2 rounded-lg font-medium text-sm transition-all ${
            isSelected
              ? 'bg-purple-600 hover:bg-purple-500'
              : disabled
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-gray-700 hover:bg-gray-600'
          }`}
        >
          {isSelected ? 'Remove from Pack' : 'Add to Pack'}
        </button>
      </div>
    </div>
  );
}
