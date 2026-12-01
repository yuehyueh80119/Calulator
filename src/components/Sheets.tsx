import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Sheet from './Sheet';
import HandPicker from './HandPicker';
import { GameState, HistoryEntry, Player, Settings } from '../types';
import { C, ELEMENTS, FONT, alpha } from '../theme';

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
              {m === 'damage' ? '傷害累計' : '生命倒數'}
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
          <Text style={s.section}>{i === 0 ? '上方玩家' : '下方玩家'}　·　屬性</Text>
          <TextInput
            value={p.name}
            onChangeText={(name) => onPlayer(i, { name })}
            style={s.input}
            placeholder="名稱"
            placeholderTextColor={C.inkFaint}
            maxLength={16}
          />
          <View style={s.swatches}>
            {ELEMENTS.map((e) => {
              const active = p.color === e.color;
              return (
                <Pressable
                  key={e.key}
                  onPress={() => onPlayer(i, { color: e.color })}
                  style={[
                    s.swatch,
                    { borderColor: active ? e.color : C.line, backgroundColor: active ? alpha(e.color, 0.18) : 'transparent' },
                  ]}
                >
                  <View style={[s.swatchDot, { backgroundColor: e.color }]} />
                  <Text style={[s.swatchText, active && { color: C.ink }]}>{e.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}

      <View style={s.rowBetween}>
        <Text style={s.label}>螢幕保持常亮</Text>
        <Switch trackColor={{ true: C.gold, false: C.surface2 }} thumbColor="#fff" value={settings.keepAwake} onValueChange={(keepAwake) => onSettings({ keepAwake })} />
      </View>
      <View style={s.rowBetween}>
        <Text style={s.label}>觸覺回饋</Text>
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

function rollDie(sides: number) {
  return 1 + Math.floor(Math.random() * sides);
}

type DiceTab = 'dice' | 'hand';

export function DiceSheet({
  visible,
  onClose,
  onLog,
}: {
  visible: boolean;
  onClose: () => void;
  onLog?: (text: string) => void;
}) {
  const [tab, setTab] = useState<DiceTab>('dice');
  const [result, setResult] = useState<{ label: string; text: string } | null>(null);
  const roll = (label: string, sides: number) => {
    const n = rollDie(sides);
    const text = sides === 2 ? (n === 1 ? '正面' : '反面') : String(n);
    setResult({ label, text });
    onLog?.(`${label}：${text}`);
  };
  return (
    <Sheet visible={visible} title="骰子" onClose={onClose}>
      <View style={s.segment}>
        {(
          [
            ['dice', '擲骰'],
            ['hand', '隨機選手牌'],
          ] as const
        ).map(([key, label]) => (
          <Pressable key={key} onPress={() => setTab(key)} style={[s.segItem, tab === key && s.segActive]}>
            <Text style={[s.segText, tab === key && s.segTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'dice' ? (
        <>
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
        </>
      ) : (
        <HandPicker onResult={onLog} />
      )}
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
        • 角落的「LV」是勇者（Champion）等級，點一下 +1（0→3 循環）。{'\n'}
        • 預設為「傷害累計」：Grand Archive 的勇者是累積傷害，達到勇者生命值即落敗。也可以在設定改成生命倒數。{'\n'}
        • 中間的圓形按鈕可以重新開始、擲骰決定先手、復原上一步、開啟設定，以及骰子、紀錄、卡牌搜尋。{'\n'}
        • 骰子 →「隨機選手牌」：設定對手手牌張數與要選的張數（1–3），擲骰後會標出被選中的位置（由左至右編號）。{'\n'}
        • 卡牌搜尋會開啟 Grand Archive 官方卡牌資料庫。
      </Text>
    </Sheet>
  );
}

export function openCardSearch() {
  Linking.openURL(GA_INDEX_URL).catch(() => {});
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
  input: {
    backgroundColor: C.surface,
    color: C.ink,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 16,
    borderWidth: 1,
    borderColor: C.line,
  },
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  swatch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  swatchDot: { width: 10, height: 10, borderRadius: 5 },
  swatchText: { color: C.inkDim, fontSize: 14, fontWeight: '600' },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  historyText: { color: C.ink, fontSize: 15, flex: 1, lineHeight: 21 },
  historyTime: { color: C.inkFaint, fontSize: 12, fontVariant: ['tabular-nums'] },
  diceResult: {
    alignItems: 'center',
    paddingVertical: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: C.bg,
  },
  diceLabel: { color: C.gold, fontSize: 12, fontWeight: '600', letterSpacing: 3 },
  diceValue: { color: C.ink, fontSize: 88, fontFamily: FONT.numeral, lineHeight: 104 },
  diceRow: { flexDirection: 'row', gap: 10 },
  diceBtn: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.goldLine,
    backgroundColor: C.surface2,
  },
  diceBtnText: { color: C.ink, fontSize: 16, fontWeight: '600', letterSpacing: 1.5 },
});
