export type RateUnit = 'hour' | 'day' | 'trip';

/**
 * A copy of what the card showed when the user tapped the heart, so the saved
 * list draws without asking each feature for its data again.
 */
export interface SavedWorker {
  id: string;
  name: string;
  skills: string[];
  area: string;
  distanceKm: number;
  rating: number;
  dailyRate: number;
  verified: boolean;
  availableToday: boolean;
}

export interface SavedMachine {
  id: string;
  title: string;
  ownerName: string;
  area: string;
  distanceKm: number;
  rating: number;
  rate: number;
  rateUnit: RateUnit;
  availableToday: boolean;
}

export interface SavedSupplier {
  id: string;
  name: string;
  products: string[];
  distanceKm: number;
  rating: number;
  phone: string;
}

export interface SavedLists {
  workers: SavedWorker[];
  machines: SavedMachine[];
  suppliers: SavedSupplier[];
}

export type SavedKind = keyof SavedLists;
export type SavedItem<K extends SavedKind> = SavedLists[K][number];
