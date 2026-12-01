import AsyncStorage from '@react-native-async-storage/async-storage';
import { GameState } from './types';
import { DEFAULT_COLORS, ELEMENTS } from './theme';

// Storage key kept from the app's earlier name so saved games carry over.
const KEY = 'ga-life-counter/v1';
const OLD_TOP_DEFAULT = ELEMENTS.find((e) => e.key === 'arcane')!.color;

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
    let players =
      parsed.players?.length === 2
        ? parsed.players.map((p, i) => (valid.has(p.color) ? p : { ...p, color: DEFAULT_COLORS[i] }))
        : DEFAULT_STATE.players;
    // The top player's default changed from 秘 (arcane) to 光 (luxem): move players still on the old defaults.
    if (players[0].color === OLD_TOP_DEFAULT && players[1].color === DEFAULT_COLORS[1]) {
      players = [{ ...players[0], color: DEFAULT_COLORS[0] }, players[1]];
    }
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
