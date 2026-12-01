import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState } from './types';
import { DEFAULT_COLORS, ELEMENTS } from './theme';

const KEY = 'ga-life-counter/v1';

export const DEFAULT_STATE: GameState = {
  players: [
    { name: '玩家 1', value: 0, level: 0, color: DEFAULT_COLORS[0] },
    { name: '玩家 2', value: 0, level: 0, color: DEFAULT_COLORS[1] },
  ],
  settings: { mode: 'damage', startLife: 20, keepAwake: true, haptics: true },
  history: [],
};

export async function loadState(): Promise<GameState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const valid = new Set(ELEMENTS.map((e) => e.color));
    const players =
      parsed.players?.length === 2
        ? parsed.players.map((p, i) => (valid.has(p.color) ? p : { ...p, color: DEFAULT_COLORS[i] }))
        : DEFAULT_STATE.players;
    return {
      players,
      settings: { ...DEFAULT_STATE.settings, ...parsed.settings },
      history: parsed.history ?? [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveState(state: GameState) {
  AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}
