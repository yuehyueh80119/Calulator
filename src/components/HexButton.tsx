import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';

interface Props {
  open: boolean;
  onPress: () => void;
  size?: number;
}

/** Hexagonal centre button: dark with ☰ when closed, iridescent with ✕ when open. */
export default function HexButton({ open, onPress, size = 64 }: Props) {
  const s = size;
  const pts = (inset: number) => {
    const r = s / 2 - inset;
    const c = s / 2;
    return Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      return `${c + r * Math.cos(a)},${c + r * Math.sin(a)}`;
    }).join(' ');
  };
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={open ? '關閉選單' : '開啟選單'}>
      <View style={{ width: s, height: s }}>
        <Svg width={s} height={s}>
          <Defs>
            <LinearGradient id="iri" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#FFB3E6" />
              <Stop offset="0.5" stopColor="#E9F5FF" />
              <Stop offset="1" stopColor="#8FD8FF" />
            </LinearGradient>
            <LinearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#B9A6FF" />
              <Stop offset="1" stopColor="#7FE3FF" />
            </LinearGradient>
          </Defs>
          <Polygon points={pts(0)} fill="#000" />
          <Polygon points={pts(4)} fill="url(#rim)" />
          <Polygon points={pts(7)} fill={open ? 'url(#iri)' : '#111'} />
        </Svg>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <View style={styles.center}>
            <Text style={[styles.icon, { color: open ? '#000' : '#fff', fontSize: s * 0.36 }]}>
              {open ? '✕' : '☰'}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { fontWeight: '900' },
});
