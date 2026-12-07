import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts, Cinzel_500Medium, Cinzel_700Bold } from '@expo-google-fonts/cinzel';

import PlayerPanel from './src/components/PlayerPanel';
import CenterButton from './src/components/CenterButton';
import RadialMenu from './src/components/RadialMenu';
import RollFace from './src/components/RollFace';
import { HandSheet, HelpSheet, HistorySheet, SettingsSheet } from './src/components/Sheets';
import { SheetFlipContext } from './src/components/Sheet';
import { DEFAULT_STATE, loadState, saveState } from './src/storage';
import { GameState, HistoryEntry, Player, Settings } from './src/types';
import { C } from './src/theme';
import { playerName, useStrings } from './src/i18n';

const COMMIT_DELAY = 1800;
const MAX_HISTORY = 300;

type SheetName = 'settings' | 'history' | 'help' | 'hand' | null;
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
  const t = useStrings();
  const tRef = useRef(t);
  tRef.current = t;
  const [state, setState] = useState<GameState>(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheet, setSheet] = useState<SheetName>(null);
  const [sheetFlipped, setSheetFlipped] = useState(false);
  const [roll, setRoll] = useState<RollState | null>(null);
  const rollTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [deltas, setDeltas] = useState<[number, number]>([0, 0]);
  const [resetKey, setResetKey] = useState(0);
  const [countDown, setCountDown] = useState<[number, number] | null>(null);
  const countTimer = useRef<ReturnType<typeof setInterval> | null>(null);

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

  // Android back button: close the centre menu / roll screen instead of leaving the app.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (menuOpen) {
        setMenuOpen(false);
        return true;
      }
      if (roll) {
        if (rollTimer.current) clearInterval(rollTimer.current);
        rollTimer.current = null;
        setRoll(null);
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [menuOpen, roll]);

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
          text: tRef.current.logChange(playerName(tRef.current, i), p.base, player.value, `${diff > 0 ? '+' : ''}${diff}`),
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
      if (countTimer.current) {
        clearInterval(countTimer.current);
        countTimer.current = null;
        setCountDown(null);
      }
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

  const setPlayer = (i: number, patch: Partial<Player>) =>
    setState((s) => ({ ...s, players: s.players.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }));

  const addCounters = (i: number, n: number) =>
    setState((s) => ({
      ...s,
      players: s.players.map((p, idx) => (idx === i ? { ...p, counters: Math.max(0, (p.counters ?? 0) + n) } : p)),
    }));

  const setSettings = (patch: Partial<Settings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));

  const stopCountDown = () => {
    if (countTimer.current) clearInterval(countTimer.current);
    countTimer.current = null;
    setCountDown(null);
  };

  const restart = () => {
    flushAll();
    setMenuOpen(false);
    const s = stateRef.current;
    const start = s.settings.mode === 'damage' ? 0 : s.settings.startLife;
    const from = s.players.map((p) => p.value) as [number, number];
    setState((prev) => ({
      ...prev,
      players: prev.players.map((p) => ({ ...p, value: start, level: 0, counters: 0 })),
      history: [...prev.history, { id: newId(), t: Date.now(), text: tRef.current.newGame }].slice(-MAX_HISTORY),
    }));

    // Rewind animation: both numbers count back to the start value, with a shimmer and a bounce.
    setResetKey((k) => k + 1);
    if (countTimer.current) clearInterval(countTimer.current);
    const TICKS = 14;
    let tick = 0;
    setCountDown(from);
    countTimer.current = setInterval(() => {
      tick++;
      const t = 1 - Math.pow(1 - tick / TICKS, 3); // ease-out
      setCountDown(from.map((f) => Math.round(f + (start - f) * t)) as [number, number]);
      if (tick >= TICKS) {
        stopCountDown();
        if (stateRef.current.settings.haptics && Platform.OS !== 'web')
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      }
    }, 36);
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
        const names = stateRef.current.players.map((_, idx) => playerName(tRef.current, idx));
        pushHistory({ player: winner, text: tRef.current.logRoll(names[1], b, names[0], a, names[winner]) });
      } else {
        setRoll((r) => (r ? { ...r, values: [d20(), d20()] } : r));
      }
    }, 65);
  };

  const openSheet = (name: SheetName, flipped: boolean) => {
    setSheetFlipped(flipped);
    flushAll();
    setMenuOpen(false);
    setSheet(name);
  };

  const subtitle = state.settings.mode === 'damage' ? t.modeDamage : t.modeLife;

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
                label={playerName(t, i)}
                flipped={i === 0}
                dimmed={menuOpen}
                delta={deltas[i]}
                subtitle={subtitle}
                onStep={(n) => step(i, n)}
                onPickCards={() => openSheet('hand', i === 0)}
                onCounter={(n) => addCounters(i, n)}
                displayValue={countDown?.[i]}
                resetKey={resetKey}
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
                { label: t.restart, onPress: restart },
                { label: t.rollFirst, onPress: rollFirst },
              ]}
              tools={[
                { icon: 'history', label: t.history, onPress: (flipped) => openSheet('history', flipped) },
                { icon: 'settings', label: t.settings, onPress: (flipped) => openSheet('settings', flipped) },
                { icon: 'help', label: t.help, onPress: (flipped) => openSheet('help', flipped) },
                { icon: 'undo', label: t.undo, onPress: undo },
              ]}
            />
          )}
          <CenterButton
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

      </View>

      <SheetFlipContext.Provider value={sheetFlipped}>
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
        <HelpSheet visible={sheet === 'help'} onClose={() => setSheet(null)} />
        <HandSheet
          visible={sheet === 'hand'}
          onClose={() => setSheet(null)}
          onLog={(text) => pushHistory({ text })}
        />
      </SheetFlipContext.Provider>
    </View>
  );
}


const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 8 },
  board: { flex: 1, gap: 10 },
  slot: { flex: 1 },
  centerLayer: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
