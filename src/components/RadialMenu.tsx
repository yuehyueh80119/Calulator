import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MENU_COLORS } from '../theme';

export interface MenuItem {
  label: string;
  onPress: () => void;
}

const RADIUS = 96;
const W = 112;
const H = 40;

/** Pills arranged in a ring around the centre button, rotated tangentially so both players can read them. */
export default function RadialMenu({ items }: { items: MenuItem[] }) {
  return (
    <View style={styles.ring} pointerEvents="box-none">
      {items.map((item, i) => {
        const angle = -90 + (360 / items.length) * i;
        const rad = (angle * Math.PI) / 180;
        const x = Math.cos(rad) * RADIUS;
        const y = Math.sin(rad) * RADIUS;
        return (
          <Pressable
            key={item.label}
            onPress={item.onPress}
            style={[
              styles.pill,
              {
                backgroundColor: MENU_COLORS[i % MENU_COLORS.length],
                transform: [{ translateX: x }, { translateY: y }, { rotate: `${angle + 90}deg` }],
              },
            ]}
          >
            <Text style={styles.label} numberOfLines={1}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', width: 0, height: 0, alignItems: 'center', justifyContent: 'center' },
  pill: {
    position: 'absolute',
    left: -W / 2,
    top: -H / 2,
    width: W,
    height: H,
    borderRadius: H / 2,
    borderWidth: 2,
    borderColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 15, fontWeight: '900', color: '#000' },
});
