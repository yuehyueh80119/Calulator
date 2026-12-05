export type Mode = 'damage' | 'life';

export interface Player {
  name: string;
  value: number;
  level: number; // Grand Archive champion level 0-3
  color: string;
  /** File name of the player's background photo in the app's document folder. */
  background?: string;
}

export interface HistoryEntry {
  id: string;
  t: number;
  text: string;
  player?: number;
  from?: number;
  to?: number;
}

export interface Settings {
  mode: Mode;
  startLife: number;
  keepAwake: boolean;
  haptics: boolean;
}

export interface GameState {
  players: Player[];
  settings: Settings;
  history: HistoryEntry[];
}
