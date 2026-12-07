import { Alert, Image, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import Sheet from './Sheet';
import { backgroundUri, deleteBackground, pickBackground } from '../background';
import HandPicker from './HandPicker';
import { GameState, HistoryEntry, Player, Settings } from '../types';
import { C, ELEMENTS, FONT, alpha } from '../theme';
import { useStrings } from '../i18n';

/* ---------- Settings ---------- */

interface SettingsProps {
  visible: boolean;
  onClose: () => void;
  state: GameState;
  onSettings: (patch: Partial<Settings>) => void;
  onPlayer: (index: number, patch: Partial<Player>) => void;
}

export function SettingsSheet({ visible, onClose, state, onSettings, onPlayer }: SettingsProps) {
  const t = useStrings();
  const { settings, players } = state;

  const choosePhoto = async (i: number) => {
    try {
      const name = await pickBackground();
      if (!name) return;
      deleteBackground(players[i].background);
      onPlayer(i, { background: name });
    } catch {
      Alert.alert(t.photoFailed);
    }
  };

  const removePhoto = (i: number) => {
    deleteBackground(players[i].background);
    onPlayer(i, { background: undefined });
  };

  return (
    <Sheet visible={visible} title={t.settings} onClose={onClose}>
      <Text style={s.section}>{t.countingMode}</Text>
      <View style={s.segment}>
        {(['damage', 'life'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => onSettings({ mode: m })}
            style={[s.segItem, settings.mode === m && s.segActive]}
          >
            <Text style={[s.segText, settings.mode === m && s.segTextActive]}>
              {m === 'damage' ? t.damageMode : t.lifeMode}
            </Text>
          </Pressable>
        ))}
      </View>
      {settings.mode === 'life' && (
        <View style={s.rowBetween}>
          <Text style={s.label}>{t.startLife}</Text>
          <View style={s.stepper}>
            <StepBtn label="−" onPress={() => onSettings({ startLife: Math.max(1, settings.startLife - 1) })} />
            <Text style={s.stepValue}>{settings.startLife}</Text>
            <StepBtn label="+" onPress={() => onSettings({ startLife: settings.startLife + 1 })} />
          </View>
        </View>
      )}
      <Text style={s.hint}>{t.applyHint}</Text>

      {players.map((p, i) => (
        <View key={i} style={s.card}>
          <Text style={s.section}>{i === 0 ? t.topPlayer : t.bottomPlayer}　·　{t.element}</Text>
          <View style={s.swatches}>
            {ELEMENTS.map((e) => {
              const active = p.color === e.color;
              return (
                <Pressable
                  key={e.key}
                  onPress={() => onPlayer(i, { color: e.color })}
                  accessibilityRole="button"
                  accessibilityLabel={t.elements[e.key] ?? e.name}
                  accessibilityState={{ selected: active }}
                  hitSlop={4}
                  style={[
                    s.swatch,
                    { borderColor: active ? e.color : C.line, backgroundColor: active ? alpha(e.color, 0.18) : 'transparent' },
                  ]}
                >
                  <View style={[s.swatchDot, { backgroundColor: e.color }]} />
                </Pressable>
              );
            })}
          </View>
          <Text style={s.subSection}>{t.background}</Text>
          <View style={s.photoRow}>
            {p.background ? (
              <Image source={{ uri: backgroundUri(p.background) }} style={s.thumb} />
            ) : (
              <View style={[s.thumb, s.thumbEmpty]} />
            )}
            <Pressable onPress={() => choosePhoto(i)} style={s.photoBtn} accessibilityRole="button">
              <Text style={s.photoBtnText}>{p.background ? t.changePhoto : t.choosePhoto}</Text>
            </Pressable>
            {p.background && (
              <Pressable onPress={() => removePhoto(i)} hitSlop={8} accessibilityRole="button">
                <Text style={s.link}>{t.removePhoto}</Text>
              </Pressable>
            )}
          </View>
          {p.background && (
            <View style={s.rowBetween}>
              <Text style={s.label}>{t.photoTint}</Text>
              <Switch
                trackColor={{ true: C.gold, false: C.surface2 }}
                thumbColor="#fff"
                value={p.photoTint !== false}
                onValueChange={(photoTint) => onPlayer(i, { photoTint })}
              />
            </View>
          )}
        </View>
      ))}

      <View style={s.rowBetween}>
        <Text style={s.label}>{t.keepAwake}</Text>
        <Switch trackColor={{ true: C.gold, false: C.surface2 }} thumbColor="#fff" value={settings.keepAwake} onValueChange={(keepAwake) => onSettings({ keepAwake })} />
      </View>
      <View style={s.rowBetween}>
        <Text style={s.label}>{t.haptics}</Text>
        <Switch trackColor={{ true: C.gold, false: C.surface2 }} thumbColor="#fff" value={settings.haptics} onValueChange={(haptics) => onSettings({ haptics })} />
      </View>
    </Sheet>
  );
}

function StepBtn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={s.stepBtn}>
      <Text style={s.stepBtnText}>{label}</Text>
    </Pressable>
  );
}

/* ---------- History ---------- */

export function HistorySheet({
  visible,
  onClose,
  history,
  players,
  onClear,
}: {
  visible: boolean;
  onClose: () => void;
  history: HistoryEntry[];
  players: Player[];
  onClear: () => void;
}) {
  const t = useStrings();
  const fmt = (time: number) => {
    const d = new Date(time);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };
  return (
    <Sheet
      visible={visible}
      title={t.history}
      onClose={onClose}
      right={
        history.length > 0 ? (
          <Pressable onPress={onClear}>
            <Text style={s.link}>{t.clear}</Text>
          </Pressable>
        ) : null
      }
    >
      {history.length === 0 && <Text style={s.hint}>{t.noHistory}</Text>}
      {[...history].reverse().map((h) => (
        <View key={h.id} style={s.historyRow}>
          <View
            style={[
              s.dot,
              { backgroundColor: h.player !== undefined ? players[h.player]?.color ?? '#888' : '#555' },
            ]}
          />
          <Text style={s.historyText}>{h.text}</Text>
          <Text style={s.historyTime}>{fmt(h.t)}</Text>
        </View>
      ))}
    </Sheet>
  );
}

/* ---------- Random hand pick ---------- */

export function HandSheet({
  visible,
  onClose,
  onLog,
}: {
  visible: boolean;
  onClose: () => void;
  onLog?: (text: string) => void;
}) {
  const t = useStrings();
  return (
    <Sheet visible={visible} title={t.handTitle} onClose={onClose}>
      <HandPicker onResult={onLog} />
    </Sheet>
  );
}

/* ---------- Help ---------- */

export function HelpSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useStrings();
  return (
    <Sheet visible={visible} title={t.help} onClose={onClose}>
      <Text style={s.body}>{t.helpLines.map((line) => `• ${line}`).join('\n')}</Text>
    </Sheet>
  );
}

const s = StyleSheet.create({
  section: { color: C.gold, fontSize: 12, fontWeight: '600', letterSpacing: 2 },
  label: { color: C.ink, fontSize: 16, fontWeight: '500' },
  hint: { color: C.inkDim, fontSize: 13, lineHeight: 19 },
  body: { color: C.ink, fontSize: 15, lineHeight: 27, opacity: 0.9 },
  link: { color: C.gold, fontSize: 14, fontWeight: '600', letterSpacing: 1 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 },
  segment: { flexDirection: 'row', backgroundColor: C.bg, borderRadius: 14, padding: 4, gap: 4, borderWidth: 1, borderColor: C.line },
  segItem: { flex: 1, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  segActive: { backgroundColor: C.surface2, borderWidth: 1, borderColor: C.goldLine },
  segText: { color: C.inkDim, fontWeight: '600', fontSize: 14, letterSpacing: 1 },
  segTextActive: { color: C.gold },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepBtn: { width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: C.goldLine, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { color: C.gold, fontSize: 20, fontWeight: '400' },
  stepValue: { color: C.ink, fontSize: 24, fontFamily: FONT.numeral, minWidth: 44, textAlign: 'center' },
  card: { backgroundColor: C.bg, borderRadius: 18, padding: 16, gap: 12, borderWidth: 1, borderColor: C.line },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  swatchDot: { width: 22, height: 22, borderRadius: 11 },
  subSection: { color: C.inkDim, fontSize: 11, fontWeight: '600', letterSpacing: 2, marginTop: 4 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 64, height: 40, borderRadius: 8 },
  thumbEmpty: { borderWidth: 1, borderColor: C.line, borderStyle: 'dashed' },
  photoBtn: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 12, borderWidth: 1, borderColor: C.goldLine },
  photoBtnText: { color: C.gold, fontSize: 14, fontWeight: '600', letterSpacing: 1 },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  historyText: { color: C.ink, fontSize: 15, flex: 1, lineHeight: 21 },
  historyTime: { color: C.inkFaint, fontSize: 12, fontVariant: ['tabular-nums'] },
});
