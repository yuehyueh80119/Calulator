import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Line, Stop } from 'react-native-svg';
import Icon from './Icon';
import { C } from '../theme';
import { useStrings } from '../i18n';

interface Props {
  open: boolean;
  onPress: () => void;
  size?: number;
}

/** Centre button: a round gilded medallion (matches the app icon). Dark with ☰ when closed, gold with ✕ when open. */
export default function CenterButton({ open, onPress, size = 66 }: Props) {
  const t = useStrings();
  const s = size;
  const c = s / 2;
  const ticks = Array.from({ length: 24 }, (_, i) => {
    const a = (Math.PI * 2 * i) / 24;
    const r1 = c - 9;
    const r2 = c - (i % 3 === 0 ? 13 : 11);
    return { x1: c + r1 * Math.cos(a), y1: c + r1 * Math.sin(a), x2: c + r2 * Math.cos(a), y2: c + r2 * Math.sin(a) };
  });
  return (
    <Pressable onPress={onPress} hitSlop={10} accessibilityRole="button" accessibilityLabel={open ? t.closeMenu : t.openMenu}>
      {({ pressed }) => (
        <View style={{ width: s, height: s, transform: [{ scale: pressed ? 0.94 : 1 }] }}>
          <Svg width={s} height={s}>
            <Defs>
              <LinearGradient id="cbMetal" x1="0" y1="0" x2="0.35" y2="1">
                <Stop offset="0" stopColor="#FFF1C9" />
                <Stop offset="0.25" stopColor="#D9B26A" />
                <Stop offset="0.5" stopColor="#8E6A2E" />
                <Stop offset="0.7" stopColor="#E8C981" />
                <Stop offset="1" stopColor="#B89048" />
              </LinearGradient>
              <LinearGradient id="cbCore" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={open ? '#EAD39C' : '#1E1E25'} />
                <Stop offset="1" stopColor={open ? '#B99657' : '#0C0C10'} />
              </LinearGradient>
            </Defs>
            <Circle cx={c} cy={c} r={c} fill={C.bg} />
            <Circle cx={c} cy={c} r={c - 4} fill="url(#cbCore)" stroke="url(#cbMetal)" strokeWidth={5} />
            {!open &&
              ticks.map((t, i) => (
                <Line key={i} {...t} stroke={C.gold} strokeOpacity={0.45} strokeWidth={1} strokeLinecap="round" />
              ))}
            <Circle
              cx={c}
              cy={c}
              r={c - 15}
              fill="none"
              stroke={open ? 'rgba(0,0,0,0.25)' : C.goldLine}
              strokeWidth={1}
            />
          </Svg>
          <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
            <Icon name={open ? 'close' : 'menu'} size={s * 0.34} color={open ? '#1A1408' : C.gold} stroke={2} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
