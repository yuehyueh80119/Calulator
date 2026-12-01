import { useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { Player } from '../types';
import { inkFor, shade } from '../theme';

interface Props {
  player: Player;
  flipped: boolean;
  dimmed: boolean;
  delta: number;
  subtitle?: string;
  onStep: (amount: number) => void;
  onLevel: () => void;
}

const HOLD_DELAY = 400;
const HOLD_INTERVAL = 90;

/** One half of the screen. Left side = −1, right side = +1 (from the owner's view). Hold to repeat. */
export default function PlayerPanel({ player, flipped, dimmed, delta, subtitle, onStep, onLevel }: Props) {
  const [size, setSize] = useState({ w: 300, h: 300 });
  const bg = dimmed ? shade(player.color, 0.55) : player.color;
  const ink = inkFor(player.color);
  const fontSize = Math.min(size.h * 0.42, size.w * (String(player.value).length > 2 ? 0.3 : 0.42));

  return (
    <View
      style={[styles.panel, { backgroundColor: bg, transform: flipped ? [{ rotate: '180deg' }] : [] }]}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <View style={styles.row}>
        <StepZone sign={-1} onStep={onStep} ink={ink} />
        <StepZone sign={1} onStep={onStep} ink={ink} />
      </View>

      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.value, { fontSize, color: ink }]} allowFontScaling={false}>
          {player.value}
        </Text>
        {subtitle ? <Text style={[styles.subtitle, { color: ink }]}>{subtitle}</Text> : null}
      </View>

      {delta !== 0 && (
        <View style={styles.deltaWrap} pointerEvents="none">
          <Text style={[styles.delta, { color: ink }]}>{delta > 0 ? `+${delta}` : delta}</Text>
        </View>
      )}

      <View style={styles.topBar} pointerEvents="box-none">
        <Text style={[styles.name, { color: ink }]} numberOfLines={1}>
          {player.name}
        </Text>
        <Pressable onPress={onLevel} style={[styles.levelChip, { borderColor: ink }]} hitSlop={8}>
          <Text style={[styles.levelText, { color: ink }]}>Lv {player.level}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function StepZone({ sign, onStep, ink }: { sign: 1 | -1; onStep: (n: number) => void; ink: string }) {
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);
  const repeated = useRef(false);

  const clear = () => {
    if (timeout.current) clearTimeout(timeout.current);
    if (interval.current) clearInterval(interval.current);
    timeout.current = null;
    interval.current = null;
  };

  return (
    <Pressable
      style={styles.zone}
      onPressIn={() => {
        repeated.current = false;
        clear();
        timeout.current = setTimeout(() => {
          repeated.current = true;
          onStep(sign);
          interval.current = setInterval(() => onStep(sign), HOLD_INTERVAL);
        }, HOLD_DELAY);
      }}
      onPressOut={() => {
        clear();
      }}
      onPress={() => {
        if (!repeated.current) onStep(sign);
      }}
      accessibilityLabel={sign > 0 ? '加一' : '減一'}
    >
      {({ pressed }) => (
        <View style={[styles.zoneInner, sign > 0 ? styles.zoneRight : styles.zoneLeft, pressed && styles.zonePressed]}>
          <Text style={[styles.sign, { color: ink }]}>{sign > 0 ? '+' : '−'}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, borderRadius: 22, overflow: 'hidden' },
  row: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  zone: { flex: 1 },
  zoneInner: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  zoneLeft: { alignItems: 'flex-start' },
  zoneRight: { alignItems: 'flex-end' },
  zonePressed: { backgroundColor: 'rgba(0,0,0,0.08)' },
  sign: { fontSize: 44, fontWeight: '300', opacity: 0.45 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  value: { fontWeight: '900', fontVariant: ['tabular-nums'], includeFontPadding: false },
  subtitle: { fontSize: 15, fontWeight: '700', opacity: 0.6, marginTop: -6 },
  deltaWrap: { position: 'absolute', top: '18%', right: '22%' },
  delta: { fontSize: 30, fontWeight: '900', opacity: 0.75 },
  topBar: {
    position: 'absolute',
    top: 14,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: { fontSize: 16, fontWeight: '800', opacity: 0.7, flexShrink: 1 },
  levelChip: { borderWidth: 2, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 3, opacity: 0.8 },
  levelText: { fontSize: 14, fontWeight: '900' },
});
