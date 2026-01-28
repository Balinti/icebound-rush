import { v4 as uuidv4 } from 'uuid';

const ANON_ID_KEY = 'beat-sample-vault-anon-id';
const PROJECTS_KEY = 'beat-sample-vault-projects';
const RECEIPTS_KEY = 'beat-sample-vault-receipts';
const PRACTICE_EXPORTS_KEY = 'beat-sample-vault-practice-exports';

export interface LocalProject {
  id: string;
  title: string;
  daw: string;
  notes: string;
  kitIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LocalReceipt {
  id: string;
  projectId: string;
  type: 'practice' | 'export';
  payload: {
    projectTitle: string;
    kits: Array<{ id: string; title: string; creator: string }>;
    daw: string;
    notes: string;
    timestamp: string;
  };
  createdAt: string;
}

export interface PracticeExportRecord {
  month: string; // YYYY-MM format
  count: number;
}

// Get or create anonymous ID
export function getAnonId(): string {
  if (typeof window === 'undefined') return '';

  let anonId = localStorage.getItem(ANON_ID_KEY);
  if (!anonId) {
    anonId = uuidv4();
    localStorage.setItem(ANON_ID_KEY, anonId);
  }
  return anonId;
}

// Projects
export function getLocalProjects(): LocalProject[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(PROJECTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveLocalProject(project: Omit<LocalProject, 'id' | 'createdAt' | 'updatedAt'>): LocalProject {
  const projects = getLocalProjects();
  const newProject: LocalProject = {
    ...project,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  projects.push(newProject);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  return newProject;
}

export function updateLocalProject(id: string, updates: Partial<LocalProject>): LocalProject | null {
  const projects = getLocalProjects();
  const index = projects.findIndex(p => p.id === id);
  if (index === -1) return null;

  projects[index] = {
    ...projects[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  return projects[index];
}

export function deleteLocalProject(id: string): void {
  const projects = getLocalProjects();
  const filtered = projects.filter(p => p.id !== id);
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(filtered));
}

// Receipts
export function getLocalReceipts(): LocalReceipt[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(RECEIPTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveLocalReceipt(receipt: Omit<LocalReceipt, 'id' | 'createdAt'>): LocalReceipt {
  const receipts = getLocalReceipts();
  const newReceipt: LocalReceipt = {
    ...receipt,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  };
  receipts.push(newReceipt);
  localStorage.setItem(RECEIPTS_KEY, JSON.stringify(receipts));
  return newReceipt;
}

export function getLocalReceiptById(id: string): LocalReceipt | null {
  const receipts = getLocalReceipts();
  return receipts.find(r => r.id === id) || null;
}

// Practice export tracking (free tier limit)
export function getPracticeExportCount(): number {
  if (typeof window === 'undefined') return 0;

  const currentMonth = new Date().toISOString().slice(0, 7);
  const data = localStorage.getItem(PRACTICE_EXPORTS_KEY);

  if (!data) return 0;

  const record: PracticeExportRecord = JSON.parse(data);
  if (record.month !== currentMonth) {
    // Reset for new month
    return 0;
  }
  return record.count;
}

export function incrementPracticeExportCount(): number {
  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentCount = getPracticeExportCount();

  const newRecord: PracticeExportRecord = {
    month: currentMonth,
    count: currentCount + 1,
  };

  localStorage.setItem(PRACTICE_EXPORTS_KEY, JSON.stringify(newRecord));
  return newRecord.count;
}

export function canUsePracticeExport(): boolean {
  const count = getPracticeExportCount();
  return count < 1; // 1 practice export per month for free tier
}

// Clear all local data (used after sync)
export function clearLocalData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(PROJECTS_KEY);
  localStorage.removeItem(RECEIPTS_KEY);
  // Keep anon ID and practice export count
}

// Get all local data for sync
export function getLocalDataForSync() {
  return {
    anonId: getAnonId(),
    projects: getLocalProjects(),
    receipts: getLocalReceipts(),
  };
}
