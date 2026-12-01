import { useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';
import { C, FONT } from '../theme';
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
  }));
}

const SPARKS = makeSparks();

/** Panel face shown while rolling for who goes first. The winner's side lights up in gold. */
export default function RollFace({ id, value, winner, settled, flipped }: Props) {
  const t = useStrings();
  const [size, setSize] = useState({ w: 300, h: 300 });
  const showWin = winner && settled;
  const fontSize = Math.min(size.h * 0.5, size.w * 0.45);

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
              <RadialGradient id={`winGlow-${id}`} cx="50%" cy="50%" rx="60%" ry="50%">
                <Stop offset="0" stopColor="#F2D58E" stopOpacity={0.55} />
                <Stop offset="1" stopColor="#F2D58E" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#win-${id})`} />
            <Rect x="0" y="0" width="100%" height="100%" fill={`url(#winGlow-${id})`} />
          </Svg>
          {SPARKS.map((s, i) => (
            <Text
              key={i}
              style={{ position: 'absolute', left: s.left, top: s.top, fontSize: s.size, color: '#F6E3B0', opacity: s.opacity }}
            >
              ✦
            </Text>
          ))}
        </>
      )}
      <View style={[styles.frame, showWin && { borderColor: C.gold }]} pointerEvents="none" />
      <View style={styles.center}>
        <Text style={[styles.caption, { opacity: settled ? 1 : 0.5 }]}>
          {settled ? (showWin ? t.first : t.second) : 'D20'}
        </Text>
        <Text
          allowFontScaling={false}
          style={[
            styles.value,
            { fontSize, lineHeight: fontSize * 1.08, color: showWin ? '#FBEBC2' : settled ? C.inkDim : C.inkFaint },
          ]}
        >
          {value}
        </Text>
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
