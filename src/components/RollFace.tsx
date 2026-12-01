import { useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { RAINBOW } from '../theme';

interface Props {
  value: number;
  winner: boolean;
  settled: boolean;
  flipped: boolean;
}

const STAR_COLORS = ['#FF3EA5', '#7B2CFF', '#00C2FF', '#FFD23F', '#2EDB6C', '#FFFFFF', '#FF6B5B'];

/** Panel face shown while rolling for who goes first. The winner gets a rainbow background with stars. */
export default function RollFace({ value, winner, settled, flipped }: Props) {
  const [size, setSize] = useState({ w: 300, h: 300 });
  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, () => ({
        left: `${Math.random() * 96}%` as const,
        top: `${Math.random() * 94}%` as const,
        size: 10 + Math.random() * 22,
        color: STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)],
        rotate: `${Math.random() * 72}deg`,
      })),
    [],
  );
  const showWin = winner && settled;
  const fontSize = Math.min(size.h * 0.42, size.w * 0.42);

  return (
    <View
      style={[styles.panel, { transform: flipped ? [{ rotate: '180deg' }] : [] }]}
      onLayout={(e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
    >
      {showWin && (
        <>
          <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
            <Defs>
              <LinearGradient id="rb" x1="0" y1="0" x2="1" y2="1">
                {RAINBOW.map((c, i) => (
                  <Stop key={c} offset={i / (RAINBOW.length - 1)} stopColor={c} />
                ))}
              </LinearGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill="url(#rb)" />
          </Svg>
          {stars.map((s, i) => (
            <Text
              key={i}
              style={{
                position: 'absolute',
                left: s.left,
                top: s.top,
                fontSize: s.size,
                color: s.color,
                opacity: 0.85,
                transform: [{ rotate: s.rotate }],
              }}
            >
              ★
            </Text>
          ))}
        </>
      )}
      <View style={styles.center}>
        <Text
          allowFontScaling={false}
          style={[
            styles.value,
            { fontSize, color: showWin ? '#000' : settled ? '#FFF' : '#8A8A8A' },
          ]}
        >
          {value}
        </Text>
        {showWin && <Text style={styles.caption}>先手！</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1, borderRadius: 22, overflow: 'hidden', backgroundColor: '#232325' },
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  value: { fontWeight: '900', fontVariant: ['tabular-nums'], includeFontPadding: false },
  caption: { fontSize: 22, fontWeight: '900', color: '#000', marginTop: -4 },
});
