import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Icon, { IconName } from './Icon';
import { C } from '../theme';

export interface MenuItem {
  label: string;
  /** flipped = pressed from the top (rotated) player's fan */
  onPress: (flipped: boolean) => void;
}

export interface ToolItem extends MenuItem {
  icon: IconName;
}

interface Props {
  items: MenuItem[];
  tools: ToolItem[];
}

// Inner arc: round tool buttons. Outer arc: menu pills, spread to fit the screen width.
const INNER = { r: 78, angles: [145, 90, 35] };
const PILL_W = 92;
const PILL_H = 38;
const TOOL = 58;

/**
 * Symmetric dual fan: one half-fan opens into each player's panel, both upright for their reader,
 * so each player sees the complete menu the right way up.
 */
export default function RadialMenu({ items, tools }: Props) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: true,
    }).start();
  }, [progress]);

  return (
    <View style={styles.anchor} pointerEvents="box-none">
      <Fan items={items} tools={tools} progress={progress} flipped={false} />
      <View style={[styles.anchor, styles.flipped]} pointerEvents="box-none">
        <Fan items={items} tools={tools} progress={progress} flipped />
      </View>
    </View>
  );
}

function Fan({ items, tools, progress, flipped }: Props & { progress: Animated.Value; flipped: boolean }) {
  const { width } = useWindowDimensions();
  const outerX = Math.min(width / 2 - 12, 190) - PILL_W / 2;
  const outer = [
    { x: -outerX, y: 100 },
    { x: -outerX * 0.62, y: 160 },
    { x: 0, y: 200 },
    { x: outerX * 0.62, y: 160 },
    { x: outerX, y: 100 },
  ];
  const place = (x: number, y: number) => ({
    opacity: progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] }),
    transform: [
      { translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [0, x] }) },
      { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, y] }) },
      { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
    ],
  });

  return (
    <View style={styles.anchor} pointerEvents="box-none">
      {tools.map((t, i) => {
        const a = (INNER.angles[i] * Math.PI) / 180;
        return (
          <Animated.View
            key={t.label}
            style={[styles.toolWrap, place(Math.cos(a) * INNER.r, Math.sin(a) * INNER.r)]}
          >
            <Pressable
              onPress={() => t.onPress(flipped)}
              style={({ pressed }) => [styles.tool, pressed && styles.pressed]}
              accessibilityLabel={t.label}
            >
              <Icon name={t.icon} size={18} color={C.gold} />
              <Text style={styles.toolLabel} numberOfLines={1}>
                {t.label}
              </Text>
            </Pressable>
          </Animated.View>
        );
      })}
      {items.map((item, i) => {
        const pos = outer[i % outer.length];
        return (
          <Animated.View
            key={item.label}
            style={[styles.pillWrap, place(pos.x, pos.y)]}
          >
            <Pressable onPress={() => item.onPress(flipped)} style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
              <Text style={styles.label} numberOfLines={1}>
                {item.label}
              </Text>
            </Pressable>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', width: 0, height: 0 },
  flipped: { left: 0, top: 0, transform: [{ rotate: '180deg' }] },
  pillWrap: { position: 'absolute', left: -PILL_W / 2, top: -PILL_H / 2, width: PILL_W, height: PILL_H },
  pill: {
    flex: 1,
    borderRadius: PILL_H / 2,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: 'rgba(20,20,26,0.96)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 13, fontWeight: '600', letterSpacing: 1.5, color: C.ink },
  toolWrap: { position: 'absolute', left: -TOOL / 2, top: -TOOL / 2, width: TOOL, height: TOOL },
  tool: {
    flex: 1,
    borderRadius: TOOL / 2,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: 'rgba(14,14,19,0.97)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  toolLabel: { fontSize: 9.5, fontWeight: '600', letterSpacing: 0.5, color: C.inkDim },
  pressed: { backgroundColor: '#2A2418', borderColor: C.gold },
});
