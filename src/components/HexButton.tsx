import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Polygon, Stop } from 'react-native-svg';
import Icon from './Icon';
import { C } from '../theme';

interface Props {
  open: boolean;
  onPress: () => void;
  size?: number;
}

/** Centre button: a gilded hexagon seal. Dark with ☰ when closed, gold with ✕ when open. */
export default function HexButton({ open, onPress, size = 66 }: Props) {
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
      {({ pressed }) => (
        <View style={{ width: s, height: s, transform: [{ scale: pressed ? 0.94 : 1 }] }}>
          <Svg width={s} height={s}>
            <Defs>
              <LinearGradient id="hexRim" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor="#F4E2B4" />
                <Stop offset="0.5" stopColor="#B8955A" />
                <Stop offset="1" stopColor="#E9D29A" />
              </LinearGradient>
              <LinearGradient id="hexCore" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={open ? '#EAD39C' : '#1E1E25'} />
                <Stop offset="1" stopColor={open ? '#B99657' : '#0C0C10'} />
              </LinearGradient>
            </Defs>
            <Polygon points={pts(0)} fill={C.bg} />
            <Polygon points={pts(3)} fill="url(#hexRim)" />
            <Polygon points={pts(5)} fill="url(#hexCore)" />
            <Polygon points={pts(9)} fill="none" stroke={open ? 'rgba(0,0,0,0.25)' : C.goldLine} strokeWidth={1} />
          </Svg>
          <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
            <Icon name={open ? 'close' : 'menu'} size={s * 0.36} color={open ? '#1A1408' : C.gold} stroke={2} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
