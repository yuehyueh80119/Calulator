import { useEffect, useState } from 'react';
import { Animated, Easing, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, FONT, NUMERAL_METRICS } from '../theme';
import { useStrings } from '../i18n';

interface Props {
  id: string;
  value: number;
  winner: boolean;
  settled: boolean;
  flipped: boolean;
}

function makeSparks() {
  return Array.from({ length: 26 }, () => ({
    left: `${4 + Math.random() * 90}%` as const,
    top: `${4 + Math.random() * 88}%` as const,
    size: 8 + Math.random() * 16,
    opacity: 0.25 + Math.random() * 0.6,
    delay: Math.random() * 1600,
    period: 1100 + Math.random() * 1300,
  }));
}

const SPARKS = makeSparks();

/** Looping 0→1→0 value that runs while `active` is true. */
function usePulse(active: boolean, period: number, delay = 0) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!active) {
      v.setValue(0);
      return;
    }
    const half = { duration: period / 2, easing: Easing.inOut(Easing.sin), useNativeDriver: true };
    const loop = Animated.loop(
      Animated.sequence([Animated.timing(v, { toValue: 1, ...half }), Animated.timing(v, { toValue: 0, ...half })]),
    );
    const start = setTimeout(() => loop.start(), delay);
    return () => {
      clearTimeout(start);
      loop.stop();
    };
  }, [active, period, delay, v]);
  return v;
}

function Spark({ s, active }: { s: (typeof SPARKS)[number]; active: boolean }) {
  const p = usePulse(active, s.period, s.delay);
  return (
    <Animated.Text
      style={{
        position: 'absolute',
        left: s.left,
        top: s.top,
        fontSize: s.size,
        color: '#F6E3B0',
        opacity: p.interpolate({ inputRange: [0, 1], outputRange: [s.opacity * 0.25, Math.min(1, s.opacity + 0.35)] }),
        transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.15] }) }],
      }}
    >
      ✦
    </Animated.Text>
  );
}

/** Panel face shown while rolling for who goes first. The winner's side lights up in gold. */
export default function RollFace({ id, value, winner, settled, flipped }: Props) {
  const t = useStrings();
  const [size, setSize] = useState({ w: 300, h: 300 });
  const showWin = winner && settled;
  const fontSize = Math.min(size.h * 0.5, size.w * 0.45);
  const glow = usePulse(showWin, 2600);
  const breathe = usePulse(showWin, 2600);

  return (
    <View
      style={[styles.panel, { transform: flipped ? [{ rotate: '180deg' }] : [] }]}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {showWin && (
        <>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <LinearGradient id={`win-${id}`} x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#3A2C12" />
                <Stop offset="1" stopColor="#120D05" />
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#win-${id})`} />
          </Svg>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1] }),
                transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] }) }],
              },
            ]}
          >
            <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
              <Defs>
                <RadialGradient id={`winGlow-${id}`} cx="50%" cy="50%" rx="60%" ry="50%">
                  <Stop offset="0" stopColor="#F2D58E" stopOpacity={0.6} />
                  <Stop offset="1" stopColor="#F2D58E" stopOpacity={0} />
                </RadialGradient>
              </Defs>
              <Rect x="0" y="0" width="100%" height="100%" fill={`url(#winGlow-${id})`} />
            </Svg>
          </Animated.View>
          {SPARKS.map((s, i) => (
            <Spark key={i} s={s} active={showWin} />
          ))}
        </>
      )}
      <View style={[styles.frame, showWin && { borderColor: C.gold }]} pointerEvents="none" />
      <View style={styles.center}>
        <Text style={[styles.caption, { opacity: settled ? 1 : 0.5 }]}>
          {settled ? (showWin ? t.first : t.second) : 'D20'}
        </Text>
        <Animated.Text
          allowFontScaling={false}
          style={[
            styles.value,
            {
              fontSize,
              // Natural line height (no clipping); pull the empty space above/below the digits in.
              marginTop: Math.max(10, fontSize * 0.06) - fontSize * NUMERAL_METRICS.inset,
              marginBottom: -fontSize * NUMERAL_METRICS.inset,
              color: showWin ? '#FBEBC2' : settled ? C.inkDim : C.inkFaint,
              transform: [
                { translateY: fontSize * NUMERAL_METRICS.centerOffset },
                { scale: showWin ? breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) : 1 },
              ],
            },
          ]}
        >
          {value}
        </Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, borderRadius: 28, overflow: 'hidden', backgroundColor: C.surface },
  frame: { ...StyleSheet.absoluteFill, margin: 7, borderRadius: 22, borderWidth: 1, borderColor: C.line },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  value: { fontFamily: FONT.numeral, includeFontPadding: false },
  caption: { fontSize: 13, fontWeight: '600', letterSpacing: 4, color: C.gold },
});
