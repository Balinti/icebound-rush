// UK Drill demo catalog seed data
// These are placeholder samples for demo purposes

export interface Creator {
  id: string;
  name: string;
  verified: boolean;
}

export interface Asset {
  id: string;
  title: string;
  genre: string;
  bpm: number;
  key: string;
  tags: string[];
  creatorId: string;
  exportCost: number;
  status: 'draft' | 'published';
  previewUrl: string;
  zipPath: string | null;
  version: number;
  sha256: string | null;
}

export const seedCreators: Creator[] = [
  {
    id: 'creator-001',
    name: 'Ghosty Beats',
    verified: true,
  },
  {
    id: 'creator-002',
    name: 'DrillerMane',
    verified: true,
  },
  {
    id: 'creator-003',
    name: 'UK SoundLab',
    verified: false,
  },
  {
    id: 'creator-004',
    name: 'Dark808s',
    verified: true,
  },
  {
    id: 'creator-005',
    name: 'London Keys',
    verified: false,
  },
];

export const seedAssets: Asset[] = [
  // Kit 1 - Dark drill vibes
  {
    id: 'kit-001',
    title: 'Midnight in Brixton',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Cm',
    tags: ['dark', 'aggressive', 'strings', '808', 'sliding bass'],
    creatorId: 'creator-001',
    exportCost: 3,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 2 - Melodic drill
  {
    id: 'kit-002',
    title: 'South London Prophecy',
    genre: 'UK Drill',
    bpm: 142,
    key: 'Gm',
    tags: ['melodic', 'piano', 'atmospheric', 'dark pads'],
    creatorId: 'creator-002',
    exportCost: 4,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 3 - Hard hitting
  {
    id: 'kit-003',
    title: 'Peckham Pressure',
    genre: 'UK Drill',
    bpm: 138,
    key: 'Fm',
    tags: ['hard', 'punchy', 'distorted 808', 'hi-hats'],
    creatorId: 'creator-001',
    exportCost: 3,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 4 - Drill with soul samples
  {
    id: 'kit-004',
    title: 'East End Echoes',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Am',
    tags: ['soul sample', 'chopped vocals', 'haunting', 'emotional'],
    creatorId: 'creator-003',
    exportCost: 5,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 5 - Minimalist drill
  {
    id: 'kit-005',
    title: 'Tottenham Tension',
    genre: 'UK Drill',
    bpm: 144,
    key: 'Dm',
    tags: ['minimal', 'space', 'hard 808', 'percussion'],
    creatorId: 'creator-004',
    exportCost: 3,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 6 - Orchestral drill
  {
    id: 'kit-006',
    title: 'Westminster Warfare',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Ebm',
    tags: ['orchestral', 'strings', 'cinematic', 'epic'],
    creatorId: 'creator-002',
    exportCost: 6,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 7 - Guitar drill
  {
    id: 'kit-007',
    title: 'Hackney Heat',
    genre: 'UK Drill',
    bpm: 141,
    key: 'Bm',
    tags: ['guitar', 'spanish', 'flamenco', 'unique'],
    creatorId: 'creator-005',
    exportCost: 4,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 8 - Vocal chops drill
  {
    id: 'kit-008',
    title: 'Camden Chaos',
    genre: 'UK Drill',
    bpm: 139,
    key: 'Cm',
    tags: ['vocal chops', 'female vocals', 'ethereal', 'dark'],
    creatorId: 'creator-004',
    exportCost: 5,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 9 - Bell heavy
  {
    id: 'kit-009',
    title: 'Lewisham Legacy',
    genre: 'UK Drill',
    bpm: 142,
    key: 'Gm',
    tags: ['bells', 'church bells', 'ominous', 'reverb'],
    creatorId: 'creator-001',
    exportCost: 3,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
  // Kit 10 - Synth heavy
  {
    id: 'kit-010',
    title: 'Croydon Cypher',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Fm',
    tags: ['synth', 'modern', 'futuristic', 'electronic'],
    creatorId: 'creator-003',
    exportCost: 4,
    status: 'published',
    previewUrl: '/audio/preview-placeholder.mp3',
    zipPath: null,
    version: 1,
    sha256: null,
  },
];

// Helper to get creator by ID
export function getCreatorById(id: string): Creator | undefined {
  return seedCreators.find(c => c.id === id);
}

// Helper to get asset by ID
export function getAssetById(id: string): Asset | undefined {
  return seedAssets.find(a => a.id === id);
}

// Helper to get assets with creator info
export function getAssetsWithCreators() {
  return seedAssets.map(asset => ({
    ...asset,
    creator: getCreatorById(asset.creatorId),
  }));
}

// DAW options for project builder
export const dawOptions = [
  'FL Studio',
  'Ableton Live',
  'Logic Pro',
  'Pro Tools',
  'Cubase',
  'Studio One',
  'Reaper',
  'GarageBand',
  'Other',
];
