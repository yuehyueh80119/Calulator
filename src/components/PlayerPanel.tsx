import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { backgroundUri } from '../background';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Player } from '../types';
import { C, FONT, NUMERAL_METRICS, alpha, shade } from '../theme';
import Icon from './Icon';
import { useStrings } from '../i18n';

interface Props {
  id: string;
  player: Player;
  /** Shown in the top-left corner ("玩家 1", "Player 2"). */
  label: string;
  flipped: boolean;
  dimmed: boolean;
  delta: number;
  subtitle?: string;
  onStep: (amount: number) => void;
  onPickCards: () => void;
  /** Adds n (±1) to the player's counters. */
  onCounter: (n: number) => void;
  /** Value to show instead of player.value (used while the restart count-down animates). */
  displayValue?: number;
  /** Bumped on every restart to play the shimmer + bounce. */
  resetKey: number;
}

const HOLD_DELAY = 400;

const HOLD_INTERVAL = 90;

/** One half of the screen. Left side = −1, right side = +1 (from the owner's view). Hold to repeat. */
export default function PlayerPanel({
  id,
  player,
  label,
  flipped,
  dimmed,
  delta,
  subtitle,
  onStep,
  onPickCards,
  onCounter,
  displayValue,
  resetKey,
}: Props) {
  const t = useStrings();
  const [size, setSize] = useState({ w: 300, h: 300 });
  const [sweep] = useState(() => new Animated.Value(0));
  const [pulse] = useState(() => new Animated.Value(1));
  const accent = player.color;
  const shown = displayValue ?? player.value;
  const digits = String(shown).length;
  const photo = !!player.background;
  /** With the tint off, a photo keeps its own colours under a light dark wash that keeps the number readable. */
  const tinted = !photo || player.photoTint !== false;

  useEffect(() => {
    if (!resetKey) return;
    sweep.setValue(0);
    pulse.setValue(1);
    Animated.parallel([
      Animated.timing(sweep, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(520),
        Animated.timing(pulse, { toValue: 1.14, duration: 110, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(pulse, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
      ]),
    ]).start();
  }, [resetKey, sweep, pulse]);

  const bandW = size.w * 0.55;
  const fontSize = Math.min(size.h * 0.5, size.w * (digits > 2 ? 0.3 : digits > 1 ? 0.42 : 0.5));

  return (
    <View
      style={[styles.panel, { transform: flipped ? [{ rotate: '180deg' }] : [] }]}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {player.background ? (
        <Image
          source={{ uri: backgroundUri(player.background) }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
        />
      ) : null}
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          {/* Over a photo the element tint goes translucent, so the photo shows but the number stays readable. */}
          <LinearGradient id={`bg-${id}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={tinted ? shade(accent, 0.62) : '#000'} stopOpacity={!photo ? 1 : tinted ? 0.5 : 0.15} />
            <Stop offset="1" stopColor={tinted ? shade(accent, 0.9) : '#000'} stopOpacity={!photo ? 1 : tinted ? 0.7 : 0.45} />
          </LinearGradient>
          <RadialGradient id={`glow-${id}`} cx="50%" cy="54%" rx="55%" ry="45%">
            <Stop offset="0" stopColor={accent} stopOpacity={0.38} />
            <Stop offset="1" stopColor={accent} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#bg-${id})`} />
        {tinted && <Rect x="0" y="0" width="100%" height="100%" fill={`url(#glow-${id})`} />}
      </Svg>
      <View style={[styles.frame, { borderColor: alpha(accent, 0.35) }]} pointerEvents="none" />

      <Animated.View
        pointerEvents="none"
        style={[
          styles.sweep,
          {
            width: bandW,
            opacity: sweep.interpolate({ inputRange: [0, 0.1, 0.85, 1], outputRange: [0, 1, 1, 0] }),
            transform: [
              { translateX: sweep.interpolate({ inputRange: [0, 1], outputRange: [-bandW * 1.4, size.w + bandW * 0.4] }) },
              { rotate: '18deg' },
            ],
          },
        ]}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={`sweep-${id}`} x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#F2D58E" stopOpacity={0} />
              <Stop offset="0.4" stopColor="#F2D58E" stopOpacity={0.28} />
              <Stop offset="0.5" stopColor="#FFF6DD" stopOpacity={0.55} />
              <Stop offset="0.6" stopColor="#F2D58E" stopOpacity={0.28} />
              <Stop offset="1" stopColor="#F2D58E" stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill={`url(#sweep-${id})`} />
        </Svg>
      </Animated.View>

      <View style={styles.row}>
        <StepZone sign={-1} onStep={onStep} />
        <StepZone sign={1} onStep={onStep} />
      </View>

      {/* The number sits on the panel's vertical centre, level with the − / + signs;
          the caption and the change pill hang above and below it without shifting it. */}
      <View style={styles.center} pointerEvents="none">
        <View style={styles.valueWrap}>
          {subtitle ? (
            <View style={[styles.attach, styles.above, { marginBottom: Math.max(12, fontSize * 0.08) - fontSize * NUMERAL_METRICS.inset }]}>
              <Text style={styles.subtitle}>{subtitle}</Text>
            </View>
          ) : null}
          <Animated.Text
            style={[
              styles.value,
              { fontSize, transform: [{ translateY: fontSize * NUMERAL_METRICS.centerOffset }, { scale: pulse }] },
            ]}
            allowFontScaling={false}
          >
            {shown}
          </Animated.Text>
          <View style={[styles.attach, styles.below, { marginTop: Math.max(8, fontSize * 0.05) - fontSize * NUMERAL_METRICS.inset }]}>
            <View style={[styles.deltaPill, { borderColor: alpha(accent, 0.6), opacity: delta !== 0 ? 1 : 0 }]}>
              <Text style={[styles.delta, { color: C.ink }]}>{delta > 0 ? `+${delta}` : delta || '0'}</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.topBar} pointerEvents="box-none">
        <Text style={styles.name} numberOfLines={1}>
          {label}
        </Text>
        <Pressable onPress={onPickCards} style={styles.pick} hitSlop={10} accessibilityLabel={t.pickCardsA11y}>
          <Icon name="cards" size={15} color={C.gold} />
          <Text style={styles.pickText}>{t.pickCards}</Text>
        </Pressable>
      </View>

      <View style={styles.counterBar} pointerEvents="box-none">
        <Pressable
          onPress={() => onCounter(-1)}
          style={({ pressed }) => [styles.counterBtn, pressed && styles.counterBtnPressed]}
          hitSlop={8}
          accessibilityLabel={t.counterMinus}
        >
          <Text style={styles.counterSign}>−</Text>
        </Pressable>
        <View style={styles.counterValueWrap} pointerEvents="none">
          <Text style={styles.counterLabel}>{t.counters}</Text>
          <Text style={styles.counterValue} allowFontScaling={false}>
            {player.counters ?? 0}
          </Text>
        </View>
        <Pressable
          onPress={() => onCounter(1)}
          style={({ pressed }) => [styles.counterBtn, pressed && styles.counterBtnPressed]}
          hitSlop={8}
          accessibilityLabel={t.counterPlus}
        >
          <Text style={styles.counterSign}>+</Text>
        </Pressable>
      </View>

      {dimmed && <View style={styles.dim} pointerEvents="none" />}
    </View>
  );
}

function StepZone({ sign, onStep }: { sign: 1 | -1; onStep: (n: number) => void }) {
  const t = useStrings();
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
      accessibilityLabel={sign > 0 ? t.plusOne : t.minusOne}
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
    textAlign: 'center',
    fontFamily: FONT.numeral,
    color: C.ink,
    includeFontPadding: false,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 18,
  },
  valueWrap: { alignSelf: 'stretch', alignItems: 'center' },
  attach: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  above: { bottom: '100%' },
  below: { top: '100%' },
  subtitle: { fontSize: 12, fontWeight: '600', letterSpacing: 4, color: C.inkDim },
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
  pick: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: 'rgba(0,0,0,0.22)',
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1.5,
    color: C.inkDim,
    flexShrink: 1,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  pickText: { fontSize: 13, fontWeight: '600', letterSpacing: 1.5, color: C.ink },
  counterBar: {
    position: 'absolute',
    bottom: 22,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },
  counterBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  counterBtnPressed: { backgroundColor: 'rgba(255,255,255,0.12)' },
  counterSign: { fontSize: 20, lineHeight: 22, color: C.ink, fontWeight: '500' },
  counterValueWrap: { alignItems: 'center', minWidth: 56 },
  counterLabel: { fontSize: 10, fontWeight: '600', letterSpacing: 2, color: C.inkDim },
  counterValue: {
    fontFamily: FONT.numeral,
    fontSize: 26,
    color: C.ink,
    includeFontPadding: false,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  sweep: { position: 'absolute', top: '-25%', height: '150%', left: 0 },
  dim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(5,5,8,0.78)' },
});
