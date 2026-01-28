import { Metadata } from 'next';

interface ReceiptPageProps {
  params: { id: string };
}

async function getReceipt(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://beat-sample-vault.vercel.app';
  try {
    const res = await fetch(`${baseUrl}/api/receipt/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: ReceiptPageProps): Promise<Metadata> {
  const receipt = await getReceipt(params.id);
  const title = receipt?.payload?.projectTitle
    ? `Receipt: ${receipt.payload.projectTitle}`
    : 'License Receipt';

  return {
    title: `${title} | Beat Sample Vault`,
    description: 'Verified license receipt for sample usage',
  };
}

export default async function ReceiptPage({ params }: ReceiptPageProps) {
  const receipt = await getReceipt(params.id);

  if (!receipt) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-4">Receipt Not Found</h1>
          <p className="text-gray-400">
            This receipt does not exist or may have been removed.
          </p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
    });
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] py-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Verified Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-500/10 border border-green-500/20 rounded-full text-sm text-green-300 mb-4">
            <svg
              className="w-4 h-4"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            Verified by Beat Sample Vault
          </div>
          <h1 className="text-3xl font-bold mb-2">License Receipt</h1>
          <p className="text-gray-400">
            Receipt ID: {params.id}
          </p>
        </div>

        {/* Receipt Card */}
        <div className="bg-gray-800 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 p-6">
            <h2 className="text-xl font-semibold">
              {receipt.payload?.projectTitle || 'Untitled Project'}
            </h2>
            <p className="text-white/70 text-sm mt-1">
              Export Receipt · {receipt.type}
            </p>
          </div>

          {/* Details */}
          <div className="p-6 space-y-6">
            {/* Kits Used */}
            <div>
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
                Licensed Samples
              </h3>
              <div className="space-y-2">
                {receipt.payload?.kits?.map((kit: { id: string; title: string; creator: string }) => (
                  <div
                    key={kit.id}
                    className="flex items-center justify-between bg-gray-700/50 rounded-lg p-3"
                  >
                    <div>
                      <p className="font-medium">{kit.title}</p>
                      <p className="text-sm text-gray-400">by {kit.creator}</p>
                    </div>
                    <svg
                      className="w-5 h-5 text-green-400"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                ))}
              </div>
            </div>

            {/* Project Details */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">
                  DAW
                </h3>
                <p>{receipt.payload?.daw || 'N/A'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">
                  Type
                </h3>
                <p className="capitalize">{receipt.type}</p>
              </div>
            </div>

            {/* Notes */}
            {receipt.payload?.notes && (
              <div>
                <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">
                  Notes
                </h3>
                <p className="text-gray-300">{receipt.payload.notes}</p>
              </div>
            )}

            {/* Timestamp */}
            <div className="pt-4 border-t border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">
                    Generated
                  </h3>
                  <p>{formatDate(receipt.created_at)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Verification Notice */}
        <div className="mt-6 bg-gray-800/50 rounded-xl p-4 text-center">
          <p className="text-sm text-gray-400">
            This receipt verifies that the holder has properly licensed the above
            samples through Beat Sample Vault for use in their production.
          </p>
        </div>
      </div>
    </div>
  );
}
