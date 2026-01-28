'use client';

import { LocalReceipt } from '@/lib/localStore';

interface ReceiptModalProps {
  receipt: LocalReceipt | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ReceiptModal({
  receipt,
  isOpen,
  onClose,
}: ReceiptModalProps) {
  if (!isOpen || !receipt) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-gray-800 rounded-2xl p-6 max-w-lg w-full shadow-xl max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <svg
            className="w-6 h-6"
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

        {/* Receipt Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold mb-1">Practice Receipt</h3>
          <p className="text-gray-400 text-sm">
            Receipt ID: {receipt.id.slice(0, 8)}...
          </p>
        </div>

        {/* Receipt Details */}
        <div className="bg-gray-700/50 rounded-xl p-4 space-y-4">
          <div>
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Project Title
            </span>
            <p className="font-medium">{receipt.payload.projectTitle}</p>
          </div>

          <div>
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              DAW
            </span>
            <p className="font-medium">{receipt.payload.daw}</p>
          </div>

          <div>
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Kits Used
            </span>
            <div className="mt-2 space-y-2">
              {receipt.payload.kits.map((kit) => (
                <div
                  key={kit.id}
                  className="flex items-center justify-between bg-gray-700 rounded-lg p-3"
                >
                  <div>
                    <p className="font-medium text-sm">{kit.title}</p>
                    <p className="text-xs text-gray-400">by {kit.creator}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {receipt.payload.notes && (
            <div>
              <span className="text-xs text-gray-400 uppercase tracking-wider">
                Notes
              </span>
              <p className="text-sm text-gray-300">{receipt.payload.notes}</p>
            </div>
          )}

          <div className="pt-4 border-t border-gray-600">
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Generated
            </span>
            <p className="font-medium text-sm">
              {formatDate(receipt.payload.timestamp)}
            </p>
          </div>
        </div>

        {/* Practice Receipt Notice */}
        <div className="mt-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5"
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
              <p className="text-sm text-yellow-200 font-medium">
                This is a practice receipt
              </p>
              <p className="text-xs text-yellow-200/70 mt-1">
                Stored locally only. Upgrade to get verified export receipts
                with clean downloads.
              </p>
            </div>
          </div>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="w-full mt-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors"
        >
          Close
        </button>
      </div>
    </div>
  );
}
