import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C } from '../theme';

export interface MenuItem {
  label: string;
  onPress: () => void;
}

const RADIUS = 100;
const W = 118;
const H = 42;

/** Pills arranged in a ring around the centre button, rotated tangentially so both players can read them. */
export default function RadialMenu({ items }: { items: MenuItem[] }) {
  return (
    <View style={styles.ring} pointerEvents="box-none">
      <View style={styles.halo} pointerEvents="none" />
      {items.map((item, i) => {
        const angle = -90 + (360 / items.length) * i;
        const rad = (angle * Math.PI) / 180;
        return (
          <Pressable
            key={item.label}
            onPress={item.onPress}
            style={({ pressed }) => [
              styles.pill,
              pressed && styles.pillPressed,
              {
                transform: [
                  { translateX: Math.cos(rad) * RADIUS },
                  { translateY: Math.sin(rad) * RADIUS },
                  { rotate: `${angle + 90}deg` },
                ],
              },
            ]}
          >
            <Text style={styles.label} numberOfLines={1}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center' },
  halo: {
    position: 'absolute',
    width: RADIUS * 2,
    height: RADIUS * 2,
    left: -RADIUS,
    top: -RADIUS,
    borderRadius: RADIUS,
    borderWidth: 1,
    borderColor: C.goldLine,
    borderStyle: 'dashed',
  },
  pill: {
    position: 'absolute',
    left: -W / 2,
    top: -H / 2,
    width: W,
    height: H,
    borderRadius: H / 2,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: 'rgba(20,20,26,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillPressed: { backgroundColor: '#2A2418', borderColor: C.gold },
  label: { fontSize: 14, fontWeight: '600', letterSpacing: 2, color: C.ink },
});
