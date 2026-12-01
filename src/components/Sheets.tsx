import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Sheet from './Sheet';
import { GameState, HistoryEntry, Player, Settings } from '../types';
import { PALETTE } from '../theme';

const GA_INDEX_URL = 'https://index.gatcg.com/';

/* ---------- Settings ---------- */

interface SettingsProps {
  visible: boolean;
  onClose: () => void;
  state: GameState;
  onSettings: (patch: Partial<Settings>) => void;
  onPlayer: (index: number, patch: Partial<Player>) => void;
}

export function SettingsSheet({ visible, onClose, state, onSettings, onPlayer }: SettingsProps) {
  const { settings, players } = state;
  return (
    <Sheet visible={visible} title="設定" onClose={onClose}>
      <Text style={s.section}>計算方式</Text>
      <View style={s.segment}>
        {(['damage', 'life'] as const).map((m) => (
          <Pressable
            key={m}
            onPress={() => onSettings({ mode: m })}
            style={[s.segItem, settings.mode === m && s.segActive]}
          >
            <Text style={[s.segText, settings.mode === m && s.segTextActive]}>
              {m === 'damage' ? '傷害累計（從 0 往上）' : '生命倒數'}
            </Text>
          </Pressable>
        ))}
      </View>
      {settings.mode === 'life' && (
        <View style={s.rowBetween}>
          <Text style={s.label}>起始生命</Text>
          <View style={s.stepper}>
            <StepBtn label="−" onPress={() => onSettings({ startLife: Math.max(1, settings.startLife - 1) })} />
            <Text style={s.stepValue}>{settings.startLife}</Text>
            <StepBtn label="+" onPress={() => onSettings({ startLife: settings.startLife + 1 })} />
          </View>
        </View>
      )}
      <Text style={s.hint}>變更計算方式或起始生命後，請按「重新開始」套用。</Text>

      {players.map((p, i) => (
        <View key={i} style={s.card}>
          <Text style={s.section}>{i === 0 ? '上方玩家' : '下方玩家'}</Text>
          <TextInput
            value={p.name}
            onChangeText={(name) => onPlayer(i, { name })}
            style={s.input}
            placeholder="名稱"
            placeholderTextColor="#777"
            maxLength={16}
          />
          <View style={s.swatches}>
            {PALETTE.map((c) => (
              <Pressable
                key={c}
                onPress={() => onPlayer(i, { color: c })}
                style={[s.swatch, { backgroundColor: c }, p.color === c && s.swatchActive]}
              />
            ))}
          </View>
        </View>
      ))}

      <View style={s.rowBetween}>
        <Text style={s.label}>螢幕保持常亮</Text>
        <Switch value={settings.keepAwake} onValueChange={(keepAwake) => onSettings({ keepAwake })} />
      </View>
      <View style={s.rowBetween}>
        <Text style={s.label}>觸覺回饋</Text>
        <Switch value={settings.haptics} onValueChange={(haptics) => onSettings({ haptics })} />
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
  const fmt = (t: number) => {
    const d = new Date(t);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
  };
  return (
    <Sheet
      visible={visible}
      title="紀錄"
      onClose={onClose}
      right={
        history.length > 0 ? (
          <Pressable onPress={onClear}>
            <Text style={s.link}>清除</Text>
          </Pressable>
        ) : null
      }
    >
      {history.length === 0 && <Text style={s.hint}>還沒有紀錄。</Text>}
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

/* ---------- Dice ---------- */

const DICE = [
  { label: 'D6', sides: 6 },
  { label: 'D20', sides: 20 },
  { label: '硬幣', sides: 2 },
];

export function DiceSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [result, setResult] = useState<{ label: string; text: string } | null>(null);
  const roll = (label: string, sides: number) => {
    const n = 1 + Math.floor(Math.random() * sides);
    setResult({ label, text: sides === 2 ? (n === 1 ? '正面' : '反面') : String(n) });
  };
  return (
    <Sheet visible={visible} title="骰子" onClose={onClose}>
      <View style={s.diceResult}>
        <Text style={s.diceLabel}>{result?.label ?? '選一顆骰子'}</Text>
        <Text style={s.diceValue}>{result?.text ?? '–'}</Text>
      </View>
      <View style={s.diceRow}>
        {DICE.map((d) => (
          <Pressable key={d.label} onPress={() => roll(d.label, d.sides)} style={s.diceBtn}>
            <Text style={s.diceBtnText}>{d.label}</Text>
          </Pressable>
        ))}
      </View>
    </Sheet>
  );
}

/* ---------- Help ---------- */

export function HelpSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Sheet visible={visible} title="說明" onClose={onClose}>
      <Text style={s.body}>
        • 點數字左半邊 −1、右半邊 +1；按住不放會連續增減。{'\n'}
        • 上方玩家的畫面是倒過來的，方便面對面遊玩。{'\n'}
        • 數字旁出現的 +N / −N 是這一波的變化量，停手約 2 秒後會寫進「紀錄」。{'\n'}
        • 右上角「Lv」是勇者（Champion）等級，點一下 +1（0→3 循環）。{'\n'}
        • 預設為「傷害累計」：Grand Archive 的勇者是累積傷害，達到勇者生命值即落敗。也可以在設定改成生命倒數。{'\n'}
        • 中間六角形按鈕可以重新開始、擲骰決定先手、復原上一步、開啟設定。{'\n'}
        • 卡牌搜尋會開啟 Grand Archive 官方卡牌資料庫。
      </Text>
    </Sheet>
  );
}

export function openCardSearch() {
  Linking.openURL(GA_INDEX_URL).catch(() => {});
}

const s = StyleSheet.create({
  section: { color: '#9A9AA5', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  label: { color: '#fff', fontSize: 16, fontWeight: '700' },
  hint: { color: '#8A8A95', fontSize: 13 },
  body: { color: '#E6E6EA', fontSize: 15, lineHeight: 26 },
  link: { color: '#FF5C7A', fontSize: 15, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  segment: { flexDirection: 'row', backgroundColor: '#2A2A30', borderRadius: 14, padding: 4, gap: 4 },
  segItem: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  segActive: { backgroundColor: '#fff' },
  segText: { color: '#BBB', fontWeight: '800', fontSize: 13 },
  segTextActive: { color: '#000' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#2C2C33', alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { color: '#fff', fontSize: 22, fontWeight: '800' },
  stepValue: { color: '#fff', fontSize: 22, fontWeight: '900', minWidth: 36, textAlign: 'center' },
  card: { backgroundColor: '#24242A', borderRadius: 16, padding: 14, gap: 10 },
  input: { backgroundColor: '#1B1B1F', color: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16 },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: 'transparent' },
  swatchActive: { borderColor: '#fff' },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  historyText: { color: '#fff', fontSize: 15, flex: 1 },
  historyTime: { color: '#77777F', fontSize: 12, fontVariant: ['tabular-nums'] },
  diceResult: { alignItems: 'center', paddingVertical: 12 },
  diceLabel: { color: '#9A9AA5', fontSize: 14, fontWeight: '800' },
  diceValue: { color: '#fff', fontSize: 96, fontWeight: '900' },
  diceRow: { flexDirection: 'row', gap: 12 },
  diceBtn: { flex: 1, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  diceBtnText: { color: '#000', fontSize: 18, fontWeight: '900' },
});
