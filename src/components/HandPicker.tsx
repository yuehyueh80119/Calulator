import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { C, FONT } from '../theme';
import { useStrings } from '../i18n';

const MAX_HAND = 15;
const PICK_OPTIONS = [1, 2, 3, 4];

/** Pick `count` distinct positions from 1..size (partial Fisher–Yates), sorted ascending. */
export function pickCards(size: number, count: number): number[] {
  const deck = Array.from({ length: size }, (_, i) => i + 1);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(Math.random() * (size - i));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count).sort((a, b) => a - b);
}

/**
 * Randomly choose 1–4 cards from an opponent's hand.
 * Cards are numbered left to right; chosen ones are lifted and gilded.
 */
export default function HandPicker({ onResult }: { onResult?: (text: string) => void }) {
  const t = useStrings();
  const [size, setSize] = useState(5);
  const [count, setCount] = useState(1);
  const [picked, setPicked] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const [handWidth, setHandWidth] = useState(280);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearInterval(timer.current);
    },
    [],
  );

  const effectiveCount = Math.min(count, size);

  const changeSize = (next: number) => {
    setSize(Math.max(1, Math.min(MAX_HAND, next)));
    setPicked([]);
  };

  const roll = () => {
    if (rolling) return;
    if (timer.current) clearInterval(timer.current);
    setRolling(true);
    let ticks = 0;
    timer.current = setInterval(() => {
      ticks++;
      if (ticks < 12) {
        setPicked(pickCards(size, effectiveCount));
        return;
      }
      if (timer.current) clearInterval(timer.current);
      timer.current = null;
      const final = pickCards(size, effectiveCount);
      setPicked(final);
      setRolling(false);
      onResult?.(t.logHand(size, effectiveCount, final));
    }, 60);
  };

  // Each card gets an equal slot of the available width (capped), so any hand size fits.
  const slot = Math.min(44, handWidth / size);
  const cardW = slot * 0.84;
  const overlap = slot - cardW;

  return (
    <View style={s.wrap}>
      <View style={s.row}>
        <Text style={s.label}>{t.handSize}</Text>
        <View style={s.stepper}>
          <StepBtn label="−" onPress={() => changeSize(size - 1)} />
          <Text style={s.stepValue}>{size}</Text>
          <StepBtn label="+" onPress={() => changeSize(size + 1)} />
        </View>
      </View>

      <View style={s.row}>
        <Text style={s.label}>{t.pickHowMany}</Text>
        <View style={s.segment}>
          {PICK_OPTIONS.map((n) => {
            const active = effectiveCount === n;
            const disabled = n > size;
            return (
              <Pressable
                key={n}
                disabled={disabled}
                accessibilityLabel={t.pickN(n)}
                onPress={() => {
                  setCount(n);
                  setPicked([]);
                }}
                style={[s.segItem, active && s.segActive, disabled && s.segDisabled]}
              >
                <Text style={[s.segText, active && s.segTextActive]}>{n}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={s.table}>
        <View style={s.hand} onLayout={(e: LayoutChangeEvent) => setHandWidth(e.nativeEvent.layout.width)}>
          {Array.from({ length: size }, (_, i) => {
            const pos = i + 1;
            const on = picked.includes(pos);
            return (
              <View key={pos} style={[s.cardCol, { marginHorizontal: overlap / 2 }]}>
                <View
                  style={[
                    s.card,
                    { width: cardW, height: cardW * 1.4 },
                    on && (rolling ? s.cardRolling : s.cardOn),
                  ]}
                >
                  <View style={[s.cardInner, on && !rolling && s.cardInnerOn]} />
                </View>
                <Text style={[s.cardNum, on && !rolling && s.cardNumOn]}>{pos}</Text>
              </View>
            );
          })}
        </View>
        <Text style={[s.result, picked.length >= 4 && s.resultLong]} numberOfLines={1} adjustsFontSizeToFit>
          {picked.length && !rolling ? t.pickedResult(picked) : rolling ? '……' : t.pickPrompt}
        </Text>
        <Text style={s.hint}>{t.numberingHint}</Text>
      </View>

      <Pressable
        onPress={roll}
        style={({ pressed }) => [s.rollBtn, pressed && s.rollBtnPressed, rolling && { opacity: 0.6 }]}
      >
        <Text style={s.rollText}>{t.rollPick(effectiveCount)}</Text>
      </Pressable>
    </View>
  );
}

function StepBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={s.stepBtn} hitSlop={6}>
      <Text style={s.stepBtnText}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: C.ink, fontSize: 16, fontWeight: '500' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: C.goldLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { color: C.gold, fontSize: 20 },
  stepValue: { color: C.ink, fontSize: 24, fontFamily: FONT.numeral, minWidth: 36, textAlign: 'center' },
  segment: {
    flexDirection: 'row',
    backgroundColor: C.bg,
    borderRadius: 12,
    padding: 3,
    gap: 3,
    borderWidth: 1,
    borderColor: C.line,
  },
  segItem: { width: 44, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segActive: { backgroundColor: C.surface2, borderWidth: 1, borderColor: C.goldLine },
  segDisabled: { opacity: 0.3 },
  segText: { color: C.inkDim, fontSize: 16, fontFamily: FONT.numeral },
  segTextActive: { color: C.gold },
  table: {
    alignItems: 'center',
    paddingTop: 26,
    paddingBottom: 16,
    paddingHorizontal: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: C.bg,
    gap: 6,
  },
  hand: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', minHeight: 80 },
  cardCol: { alignItems: 'center', gap: 6 },
  card: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(243,238,228,0.25)',
    backgroundColor: C.surface2,
    padding: 3,
  },
  cardInner: { flex: 1, borderRadius: 3, borderWidth: 1, borderColor: 'rgba(243,238,228,0.1)' },
  cardRolling: { borderColor: C.goldDim, transform: [{ translateY: -6 }] },
  cardOn: {
    borderColor: C.gold,
    backgroundColor: '#3A2C12',
    transform: [{ translateY: -14 }],
    shadowColor: C.gold,
    shadowOpacity: 0.6,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  cardInnerOn: { borderColor: C.goldDim, backgroundColor: 'rgba(217,188,126,0.18)' },
  cardNum: { color: C.inkFaint, fontSize: 11, fontFamily: FONT.numeral },
  cardNumOn: { color: C.gold },
  result: { color: C.ink, fontSize: 26, fontWeight: '700', letterSpacing: 2, marginTop: 8 },
  resultLong: { fontSize: 22, letterSpacing: 1 },
  hint: { color: C.inkFaint, fontSize: 12 },
  rollBtn: {
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    backgroundColor: C.gold,
  },
  rollBtnPressed: { backgroundColor: '#B99657' },
  rollText: { color: '#1A1408', fontSize: 16, fontWeight: '700', letterSpacing: 2 },
});
