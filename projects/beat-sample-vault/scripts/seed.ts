/**
 * Seed script for Beat Sample Vault
 * Run with: npx tsx scripts/seed.ts
 *
 * This script seeds the app-specific Supabase database with demo creators and assets.
 * It is idempotent - safe to run multiple times.
 */

import { createClient } from '@supabase/supabase-js';

// These would come from environment variables in production
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing required environment variables:');
  console.error('- NEXT_PUBLIC_SUPABASE_URL');
  console.error('- SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Seed data - same as seedCatalog.ts but for database insertion
const creators = [
  { id: 'c0000001-0000-0000-0000-000000000001', name: 'Ghosty Beats', verified: true },
  { id: 'c0000002-0000-0000-0000-000000000002', name: 'DrillerMane', verified: true },
  { id: 'c0000003-0000-0000-0000-000000000003', name: 'UK SoundLab', verified: false },
  { id: 'c0000004-0000-0000-0000-000000000004', name: 'Dark808s', verified: true },
  { id: 'c0000005-0000-0000-0000-000000000005', name: 'London Keys', verified: false },
];

const assets = [
  {
    id: 'a0000001-0000-0000-0000-000000000001',
    title: 'Midnight in Brixton',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Cm',
    tags: ['dark', 'aggressive', 'strings', '808', 'sliding bass'],
    creator_id: 'c0000001-0000-0000-0000-000000000001',
    export_cost: 3,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000002-0000-0000-0000-000000000002',
    title: 'South London Prophecy',
    genre: 'UK Drill',
    bpm: 142,
    key: 'Gm',
    tags: ['melodic', 'piano', 'atmospheric', 'dark pads'],
    creator_id: 'c0000002-0000-0000-0000-000000000002',
    export_cost: 4,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000003-0000-0000-0000-000000000003',
    title: 'Peckham Pressure',
    genre: 'UK Drill',
    bpm: 138,
    key: 'Fm',
    tags: ['hard', 'punchy', 'distorted 808', 'hi-hats'],
    creator_id: 'c0000001-0000-0000-0000-000000000001',
    export_cost: 3,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000004-0000-0000-0000-000000000004',
    title: 'East End Echoes',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Am',
    tags: ['soul sample', 'chopped vocals', 'haunting', 'emotional'],
    creator_id: 'c0000003-0000-0000-0000-000000000003',
    export_cost: 5,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000005-0000-0000-0000-000000000005',
    title: 'Tottenham Tension',
    genre: 'UK Drill',
    bpm: 144,
    key: 'Dm',
    tags: ['minimal', 'space', 'hard 808', 'percussion'],
    creator_id: 'c0000004-0000-0000-0000-000000000004',
    export_cost: 3,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000006-0000-0000-0000-000000000006',
    title: 'Westminster Warfare',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Ebm',
    tags: ['orchestral', 'strings', 'cinematic', 'epic'],
    creator_id: 'c0000002-0000-0000-0000-000000000002',
    export_cost: 6,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000007-0000-0000-0000-000000000007',
    title: 'Hackney Heat',
    genre: 'UK Drill',
    bpm: 141,
    key: 'Bm',
    tags: ['guitar', 'spanish', 'flamenco', 'unique'],
    creator_id: 'c0000005-0000-0000-0000-000000000005',
    export_cost: 4,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000008-0000-0000-0000-000000000008',
    title: 'Camden Chaos',
    genre: 'UK Drill',
    bpm: 139,
    key: 'Cm',
    tags: ['vocal chops', 'female vocals', 'ethereal', 'dark'],
    creator_id: 'c0000004-0000-0000-0000-000000000004',
    export_cost: 5,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000009-0000-0000-0000-000000000009',
    title: 'Lewisham Legacy',
    genre: 'UK Drill',
    bpm: 142,
    key: 'Gm',
    tags: ['bells', 'church bells', 'ominous', 'reverb'],
    creator_id: 'c0000001-0000-0000-0000-000000000001',
    export_cost: 3,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
  {
    id: 'a0000010-0000-0000-0000-000000000010',
    title: 'Croydon Cypher',
    genre: 'UK Drill',
    bpm: 140,
    key: 'Fm',
    tags: ['synth', 'modern', 'futuristic', 'electronic'],
    creator_id: 'c0000003-0000-0000-0000-000000000003',
    export_cost: 4,
    status: 'published',
    preview_url: '/audio/preview-placeholder.mp3',
    zip_path: null,
    version: 1,
    sha256: null,
  },
];

async function seed() {
  console.log('Starting seed...');

  // Check if already seeded
  const { data: existingCreators } = await supabase
    .from('creators')
    .select('id')
    .limit(1);

  if (existingCreators && existingCreators.length > 0) {
    console.log('Database already contains data. Skipping seed.');
    console.log('To re-seed, clear the creators and assets tables first.');
    return;
  }

  // Insert creators
  console.log('Seeding creators...');
  const { error: creatorsError } = await supabase
    .from('creators')
    .upsert(creators, { onConflict: 'id' });

  if (creatorsError) {
    console.error('Error seeding creators:', creatorsError);
    process.exit(1);
  }
  console.log(`Inserted ${creators.length} creators`);

  // Insert assets
  console.log('Seeding assets...');
  const { error: assetsError } = await supabase
    .from('assets')
    .upsert(assets, { onConflict: 'id' });

  if (assetsError) {
    console.error('Error seeding assets:', assetsError);
    process.exit(1);
  }
  console.log(`Inserted ${assets.length} assets`);

  console.log('Seed completed successfully!');
}

seed().catch(console.error);
