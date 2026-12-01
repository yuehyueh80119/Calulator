import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, Cinzel_500Medium, Cinzel_700Bold } from '@expo-google-fonts/cinzel';

import PlayerPanel from './src/components/PlayerPanel';
import HexButton from './src/components/HexButton';
import RadialMenu from './src/components/RadialMenu';
import RollFace from './src/components/RollFace';
import { DiceSheet, HelpSheet, HistorySheet, SettingsSheet, openCardSearch } from './src/components/Sheets';
import { DEFAULT_STATE, loadState, saveState } from './src/storage';
import { GameState, HistoryEntry, Player, Settings } from './src/types';
import Icon, { IconName } from './src/components/Icon';
import { C } from './src/theme';

const COMMIT_DELAY = 1800;
const MAX_HISTORY = 300;

type SheetName = 'settings' | 'history' | 'dice' | 'help' | null;
interface RollState {
  values: [number, number];
  settled: boolean;
  winner: number;
}

let idCounter = 0;
const newId = () => `${Date.now()}-${idCounter++}`;

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function KeepAwake() {
  useKeepAwake();
  return null;
}

function Main() {
  const [fontsLoaded, fontError] = useFonts({ Cinzel_500Medium, Cinzel_700Bold });
  const insets = useSafeAreaInsets();
  const [state, setState] = useState<GameState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheet, setSheet] = useState<SheetName>(null);
  const [roll, setRoll] = useState<RollState | null>(null);
  const [deltas, setDeltas] = useState<[number, number]>([0, 0]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const pending = useRef<{ base: number; timer: ReturnType<typeof setTimeout> | null }[]>([
    { base: 0, timer: null },
    { base: 0, timer: null },
  ]);

  useEffect(() => {
    loadState().then((s) => {
      setState(s);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) saveState(state);
  }, [state, loaded]);

  const pushHistory = useCallback((entry: Omit<HistoryEntry, 'id' | 't'>) => {
    setState((s) => ({
      ...s,
      history: [...s.history, { ...entry, id: newId(), t: Date.now() }].slice(-MAX_HISTORY),
    }));
  }, []);

  /** Write the pending change for a player into history. */
  const commit = useCallback(
    (i: number) => {
      const p = pending.current[i];
      if (p.timer) clearTimeout(p.timer);
      p.timer = null;
      const player = stateRef.current.players[i];
      const diff = player.value - p.base;
      if (diff !== 0) {
        pushHistory({
          player: i,
          from: p.base,
          to: player.value,
          text: `${player.name}  ${p.base} → ${player.value}（${diff > 0 ? '+' : ''}${diff}）`,
        });
      }
      setDeltas((d) => {
        const next = [...d] as [number, number];
        next[i] = 0;
        return next;
      });
    },
    [pushHistory],
  );

  const flushAll = useCallback(() => {
    [0, 1].forEach((i) => {
      if (pending.current[i].timer) commit(i);
    });
  }, [commit]);

  const step = useCallback(
    (i: number, amount: number) => {
      const s = stateRef.current;
      const current = s.players[i].value;
      const next = s.settings.mode === 'damage' ? Math.max(0, current + amount) : current + amount;
      if (next === current) return;

      const p = pending.current[i];
      if (!p.timer) p.base = current;
      else clearTimeout(p.timer);
      p.timer = setTimeout(() => commit(i), COMMIT_DELAY);

      if (s.settings.haptics && Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});

      const players = s.players.map((pl, idx) => (idx === i ? { ...pl, value: next } : pl));
      stateRef.current = { ...s, players };
      setState((prev) => ({ ...prev, players: prev.players.map((pl, idx) => (idx === i ? { ...pl, value: next } : pl)) }));
      setDeltas((d) => {
        const nd = [...d] as [number, number];
        nd[i] = next - p.base;
        return nd;
      });
    },
    [commit],
  );

  const cycleLevel = (i: number) => {
    const player = state.players[i];
    const level = (player.level + 1) % 4;
    setPlayer(i, { level });
    pushHistory({ player: i, text: `${player.name} 勇者等級 → Lv ${level}` });
  };

  const setPlayer = (i: number, patch: Partial<Player>) =>
    setState((s) => ({ ...s, players: s.players.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }));

  const setSettings = (patch: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));

  const restart = () => {
    flushAll();
    setMenuOpen(false);
    setState((s) => {
      const start = s.settings.mode === 'damage' ? 0 : s.settings.startLife;
      return {
        ...s,
        players: s.players.map((p) => ({ ...p, value: start, level: 0 })),
        history: [...s.history, { id: newId(), t: Date.now(), text: '—— 新對局 ——' }].slice(-MAX_HISTORY),
      };
    });
  };

  const undo = () => {
    flushAll();
    setState((s) => {
      const idx = [...s.history].reverse().findIndex((h) => h.player !== undefined && h.from !== undefined);
      if (idx < 0) return s;
      const realIdx = s.history.length - 1 - idx;
      const entry = s.history[realIdx];
      return {
        ...s,
        players: s.players.map((p, i) => (i === entry.player ? { ...p, value: entry.from! } : p)),
        history: s.history.filter((_, i) => i !== realIdx),
      };
    });
  };

  const rollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const rollFirst = () => {
    setMenuOpen(false);
    const d20 = () => 1 + Math.floor(Math.random() * 20);
    let a = d20();
    let b = d20();
    while (a === b) b = d20();
    const winner = a > b ? 0 : 1;
    let ticks = 0;
    setRoll({ values: [d20(), d20()], settled: false, winner });
    if (rollTimer.current) clearInterval(rollTimer.current);
    rollTimer.current = setInterval(() => {
      ticks++;
      if (ticks >= 14) {
        clearInterval(rollTimer.current!);
        rollTimer.current = null;
        setRoll({ values: [a, b], settled: true, winner });
        if (stateRef.current.settings.haptics && Platform.OS !== 'web')
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        const names = stateRef.current.players.map((p) => p.name);
        pushHistory({ player: winner, text: `擲骰定先手：${names[0]} ${a} vs ${names[1]} ${b} → ${names[winner]} 先手` });
      } else {
        setRoll((r) => (r ? { ...r, values: [d20(), d20()] } : r));
      }
    }, 65);
  };

  const openSheet = (name: SheetName) => {
    flushAll();
    setMenuOpen(false);
    setSheet(name);
  };

  const subtitle = state.settings.mode === 'damage' ? '傷 害' : '生 命';

  if (!fontsLoaded && !fontError) return <View style={styles.root} />;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6, paddingBottom: insets.bottom + 6 }]}>
      <StatusBar style="light" hidden />
      {state.settings.keepAwake && <KeepAwake />}

      <View style={styles.board}>
        {[0, 1].map((i) => (
          <View key={i} style={styles.slot}>
            {roll ? (
              <RollFace id={`r${i}`} value={roll.values[i]} winner={roll.winner === i} settled={roll.settled} flipped={i === 0} />
            ) : (
              <PlayerPanel
                id={`p${i}`}
                player={state.players[i]}
                flipped={i === 0}
                dimmed={menuOpen}
                delta={deltas[i]}
                subtitle={subtitle}
                onStep={(n) => step(i, n)}
                onLevel={() => cycleLevel(i)}
              />
            )}
          </View>
        ))}

        {roll?.settled && <Pressable style={StyleSheet.absoluteFill} onPress={() => setRoll(null)} />}
        {menuOpen && <Pressable style={StyleSheet.absoluteFill} onPress={() => setMenuOpen(false)} />}

        <View style={styles.centerLayer} pointerEvents="box-none">
          {menuOpen && (
            <RadialMenu
              items={[
                { label: '重新開始', onPress: restart },
                { label: '擲骰定先手', onPress: rollFirst },
                { label: '設定', onPress: () => openSheet('settings') },
                { label: '說明', onPress: () => openSheet('help') },
                { label: '復原', onPress: undo },
              ]}
            />
          )}
          <HexButton
            open={menuOpen || !!roll}
            onPress={() => {
              if (roll) {
                if (rollTimer.current) clearInterval(rollTimer.current);
                rollTimer.current = null;
                setRoll(null);
              } else {
                flushAll();
                setMenuOpen((o) => !o);
              }
            }}
          />
        </View>

        {menuOpen && (
          <View style={styles.toolbar}>
            <ToolButton icon="dice" label="骰子" onPress={() => openSheet('dice')} />
            <ToolButton icon="history" label="紀錄" onPress={() => openSheet('history')} />
            <ToolButton
              icon="search"
              label="卡牌搜尋"
              onPress={() => {
                setMenuOpen(false);
                openCardSearch();
              }}
            />
          </View>
        )}
      </View>

      <SettingsSheet
        visible={sheet === 'settings'}
        onClose={() => setSheet(null)}
        state={state}
        onSettings={setSettings}
        onPlayer={setPlayer}
      />
      <HistorySheet
        visible={sheet === 'history'}
        onClose={() => setSheet(null)}
        history={state.history}
        players={state.players}
        onClear={() => setState((s) => ({ ...s, history: [] }))}
      />
      <DiceSheet visible={sheet === 'dice'} onClose={() => setSheet(null)} />
      <HelpSheet visible={sheet === 'help'} onClose={() => setSheet(null)} />
    </View>
  );
}

function ToolButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.toolBtn, pressed && styles.toolBtnPressed]}>
      <Icon name={icon} size={17} color={C.gold} />
      <Text style={styles.toolLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 8 },
  board: { flex: 1, gap: 10 },
  slot: { flex: 1 },
  centerLayer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  toolbar: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: 10,
    flexDirection: 'row',
    gap: 8,
    padding: 8,
    backgroundColor: 'rgba(16,16,21,0.97)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: C.goldLine,
  },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 18,
    paddingVertical: 12,
  },
  toolBtnPressed: { backgroundColor: 'rgba(217,188,126,0.12)' },
  toolLabel: { color: C.ink, fontSize: 14, fontWeight: '600', letterSpacing: 1.5 },
});
