import { useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Player } from '../types';
import { C, FONT, alpha, shade } from '../theme';

interface Props {
  id: string;
  player: Player;
  flipped: boolean;
  dimmed: boolean;
  delta: number;
  subtitle?: string;
  onStep: (amount: number) => void;
  onLevel: () => void;
}

const HOLD_DELAY = 400;

/** The placeholder names ("玩家 1", "玩家 2") are not shown on the board; custom names are. */
const isDefaultName = (name: string) => /^\s*(玩家\s*\d+)?\s*$/.test(name);
const HOLD_INTERVAL = 90;

/** One half of the screen. Left side = −1, right side = +1 (from the owner's view). Hold to repeat. */
export default function PlayerPanel({ id, player, flipped, dimmed, delta, subtitle, onStep, onLevel }: Props) {
  const [size, setSize] = useState({ w: 300, h: 300 });
  const accent = player.color;
  const digits = String(player.value).length;
  const fontSize = Math.min(size.h * 0.5, size.w * (digits > 2 ? 0.3 : digits > 1 ? 0.42 : 0.5));

  return (
    <View
      style={[styles.panel, { transform: flipped ? [{ rotate: '180deg' }] : [] }]}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient id={`bg-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={shade(accent, 0.62)} />
            <Stop offset="1" stopColor={shade(accent, 0.9)} />
          </LinearGradient>
          <RadialGradient id={`glow-${id}`} cx="50%" cy="54%" rx="55%" ry="45%">
            <Stop offset="0" stopColor={accent} stopOpacity={0.38} />
            <Stop offset="1" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#bg-${id})`} />
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#glow-${id})`} />
      </Svg>
      <View style={[styles.frame, { borderColor: alpha(accent, 0.35) }]} pointerEvents="none" />

      <View style={styles.row}>
        <StepZone sign={-1} onStep={onStep} />
        <StepZone sign={1} onStep={onStep} />
      </View>

      <View style={styles.center} pointerEvents="none">
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        <Text style={[styles.value, { fontSize, lineHeight: fontSize * 1.08 }]} allowFontScaling={false}>
          {player.value}
        </Text>
        <View style={[styles.deltaPill, { borderColor: alpha(accent, 0.6), opacity: delta !== 0 ? 1 : 0 }]}>
          <Text style={[styles.delta, { color: C.ink }]}>{delta > 0 ? `+${delta}` : delta || '0'}</Text>
        </View>
      </View>

      <View style={styles.topBar} pointerEvents="box-none">
        {isDefaultName(player.name) ? (
          <View />
        ) : (
          <Text style={styles.name} numberOfLines={1}>
            {player.name}
          </Text>
        )}
        <Pressable onPress={onLevel} style={styles.level} hitSlop={10} accessibilityLabel={`勇者等級 ${player.level}`}>
          <Text style={styles.levelLabel}>LV</Text>
          <View style={styles.pips}>
            {[1, 2, 3].map((n) => (
              <View
                key={n}
                style={[
                  styles.pip,
                  n <= player.level ? { backgroundColor: C.gold, borderColor: C.gold } : null,
                ]}
              />
            ))}
          </View>
          <Text style={styles.levelNum}>{player.level}</Text>
        </Pressable>
      </View>

      {dimmed && <View style={styles.dim} pointerEvents="none" />}
    </View>
  );
}

function StepZone({ sign, onStep }: { sign: 1 | -1; onStep: (n: number) => void }) {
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
      onPressOut={clear}
      onPress={() => {
        if (!repeated.current) onStep(sign);
      }}
      accessibilityLabel={sign > 0 ? '加一' : '減一'}
    >
      {({ pressed }) => (
        <View style={[styles.zoneInner, sign > 0 ? styles.zoneRight : styles.zoneLeft, pressed && styles.zonePressed]}>
          <View style={styles.signWrap}>
            <View style={styles.signBar} />
            {sign > 0 && <View style={[styles.signBar, styles.signBarV]} />}
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, borderRadius: 28, overflow: 'hidden', backgroundColor: C.surface },
  frame: { ...StyleSheet.absoluteFill, margin: 7, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth * 2 },
  row: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  zone: { flex: 1 },
  zoneInner: { flex: 1, justifyContent: 'center', paddingHorizontal: 30 },
  zoneLeft: { alignItems: 'flex-start' },
  zoneRight: { alignItems: 'flex-end' },
  zonePressed: { backgroundColor: 'rgba(255,255,255,0.04)' },
  signWrap: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center', opacity: 0.4 },
  signBar: { position: 'absolute', width: 22, height: 2, borderRadius: 1, backgroundColor: C.ink },
  signBarV: { width: 2, height: 22 },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  value: {
    fontFamily: FONT.numeral,
    color: C.ink,
    includeFontPadding: false,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 18,
  },
  subtitle: { fontSize: 12, fontWeight: '600', letterSpacing: 4, color: C.inkDim, marginBottom: 2 },
  deltaPill: {
    marginTop: 4,
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  delta: { fontFamily: FONT.numeral, fontSize: 16 },
  topBar: {
    position: 'absolute',
    top: 20,
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: { fontSize: 14, fontWeight: '600', letterSpacing: 1.5, color: C.inkDim, flexShrink: 1 },
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  levelLabel: { fontFamily: FONT.numeral, fontSize: 11, letterSpacing: 1.5, color: C.gold },
  levelNum: { fontFamily: FONT.numeral, fontSize: 13, color: C.ink },
  pips: { flexDirection: 'row', gap: 4 },
  pip: { width: 7, height: 7, borderWidth: 1, borderColor: C.goldDim, transform: [{ rotate: '45deg' }] },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5,5,8,0.78)' },
});
