import { BASELINE_MANDI_RATES } from "../data/biharMandiData";
import { HubCropRate, SavedLotRecord } from "../types/mandi";

const RATES_KEY = "kisanmandi_cached_rates_v1";
const SAVED_LOTS_KEY = "kisanmandi_saved_lots_v1";

export interface CachedRatesBundle {
  rates: HubCropRate[];
  lastSyncedAt: string;
}

export function loadCachedRates(): CachedRatesBundle {
  try {
    const raw = localStorage.getItem(RATES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as CachedRatesBundle;
      if (Array.isArray(parsed.rates) && parsed.rates.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback cleanly to bundled offline rates
  }
  const initial: CachedRatesBundle = {
    rates: BASELINE_MANDI_RATES,
    lastSyncedAt: new Date().toISOString(),
  };
  saveCachedRates(initial);
  return initial;
}

export function saveCachedRates(bundle: CachedRatesBundle): void {
  try {
    localStorage.setItem(RATES_KEY, JSON.stringify(bundle));
  } catch {
    // Ignore storage quota issues on low-memory devices
  }
}

export function loadSavedLots(): SavedLotRecord[] {
  try {
    const raw = localStorage.getItem(SAVED_LOTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedLotRecord[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore
  }
  return [];
}

export function persistSavedLots(lots: SavedLotRecord[]): void {
  try {
    localStorage.setItem(SAVED_LOTS_KEY, JSON.stringify(lots.slice(0, 12)));
  } catch {
    // Ignore
  }
}
