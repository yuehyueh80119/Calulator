import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from './Icon';
import { C } from '../theme';
import { useStrings } from '../i18n';

interface Props {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  right?: ReactNode;
}

/** True when the sheet was opened from the top player's side: the sheet is then rotated to face them. */
export const SheetFlipContext = createContext(false);

/** Bottom sheet used for settings, history, dice and help. Faces whichever player opened it. */
export default function Sheet({ visible, title, onClose, children, right }: Props) {
  const t = useStrings();
  const insets = useSafeAreaInsets();
  const flipped = useContext(SheetFlipContext);
  const [slide] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!visible) return;
    slide.setValue(0);
    Animated.timing(slide, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, slide]);

  // When rotated 180°, the sheet's "bottom" edge is the physical top of the screen.
  const edgeInset = flipped ? insets.top : insets.bottom;
  const translateY = slide.interpolate({ inputRange: [0, 1], outputRange: [400, 0] });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      navigationBarTranslucent
    >
      <View style={[styles.backdrop, flipped && styles.flipped]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View style={[styles.sheet, { paddingBottom: edgeInset + 20, transform: [{ translateY }] }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <View style={styles.headerRight}>
              {right}
              <Pressable onPress={onClose} hitSlop={10} style={styles.close} accessibilityLabel={t.close}>
                <Icon name="close" size={16} color={C.inkDim} />
              </Pressable>
            </View>
          </View>
          <View style={styles.rule} />
          <ScrollView contentContainerStyle={styles.body}>{children}</ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(3,3,6,0.7)' },
  flipped: { transform: [{ rotate: '180deg' }] },
  sheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: C.goldLine,
    maxHeight: '86%',
    paddingTop: 10,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: C.inkFaint, marginBottom: 12 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 14,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  title: { color: C.ink, fontSize: 20, fontWeight: '600', letterSpacing: 3 },
  close: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rule: { height: 1, backgroundColor: C.line, marginHorizontal: 24 },
  body: { paddingHorizontal: 24, paddingTop: 18, gap: 16 },
});
