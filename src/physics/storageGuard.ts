import type { ExperimentId, PlayerProgress, StationProgress } from './types';

export const PROGRESS_STORAGE_KEY = 'physics_lab_3d_progress_v1';

const VALID_EXPERIMENT_IDS: readonly ExperimentId[] = [
  'vernier',
  'micrometer',
  'hooke',
  'pendulum',
  'dielectric',
  'ohm',
];

const MAX_LIST_ITEMS = 64;
const MAX_ID_LENGTH = 64;

export function createDefaultProgress(): PlayerProgress {
  return {
    xp: 0,
    stations: {
      vernier: { completedExamples: [], examBestStars: 0, examPassedIds: [] },
      micrometer: { completedExamples: [], examBestStars: 0, examPassedIds: [] },
      hooke: { completedExamples: [], examBestStars: 0, examPassedIds: [] },
      pendulum: { completedExamples: [], examBestStars: 0, examPassedIds: [] },
      dielectric: { completedExamples: [], examBestStars: 0, examPassedIds: [] },
      ohm: { completedExamples: [], examBestStars: 0, examPassedIds: [] },
    },
  };
}

function sanitizeStringIdList(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of input) {
    if (out.length >= MAX_LIST_ITEMS) break;
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > MAX_ID_LENGTH) continue;
    // Allow only safe identifier characters (alphanumeric, dash, underscore)
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) continue;
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

function sanitizeStation(raw: unknown): StationProgress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { completedExamples: [], examBestStars: 0, examPassedIds: [] };
  }
  const obj = raw as Record<string, unknown>;
  const rawStars =
    typeof obj.examBestStars === 'number' && Number.isFinite(obj.examBestStars)
      ? Math.max(0, Math.min(3, Math.floor(obj.examBestStars)))
      : 0;

  return {
    completedExamples: sanitizeStringIdList(obj.completedExamples),
    examBestStars: rawStars,
    examPassedIds: sanitizeStringIdList(obj.examPassedIds),
  };
}

/**
 * Strictly validates and reconstructs PlayerProgress from untrusted localStorage JSON.
 * Blocks prototype pollution keys, type confusion, and oversized/malformed values.
 */
export function sanitizePlayerProgress(raw: unknown): PlayerProgress {
  const defaults = createDefaultProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }
  const parsed = raw as Record<string, unknown>;
  const rawStations =
    parsed.stations && typeof parsed.stations === 'object' && !Array.isArray(parsed.stations)
      ? (parsed.stations as Record<string, unknown>)
      : {};

  const stations = defaults.stations;
  for (const id of VALID_EXPERIMENT_IDS) {
    if (Object.prototype.hasOwnProperty.call(rawStations, id)) {
      stations[id] = sanitizeStation(rawStations[id]);
    }
  }

  const safeXp =
    typeof parsed.xp === 'number' && Number.isFinite(parsed.xp)
      ? Math.max(0, Math.min(100000, Math.floor(parsed.xp)))
      : 0;

  return {
    xp: safeXp,
    stations,
  };
}

export function loadSafeProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw || raw.length > 32768) return createDefaultProgress();
    return sanitizePlayerProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

export function saveSafeProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore private-mode / storage quota errors gracefully
  }
}
