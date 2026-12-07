import { Locale, useLocales } from 'expo-localization';

/**
 * UI language follows the phone's language list: the first Chinese or English entry wins,
 * anything else falls back to English. Chinese (Traditional or Simplified) shows Traditional Chinese.
 */
export type Lang = 'zh' | 'en';

export function pickLang(locales: Locale[]): Lang {
  for (const l of locales) {
    if (l.languageCode === 'zh') return 'zh';
    if (l.languageCode === 'en') return 'en';
  }
  return 'en';
}

const zh = {
  // Board
  modeDamage: '傷 害',
  modeLife: '生 命',
  pickCards: '選牌',
  pickCardsA11y: '隨機選手牌',
  counters: '指示物',
  counterPlus: '指示物加一',
  counterMinus: '指示物減一',
  plusOne: '加一',
  minusOne: '減一',
  openMenu: '開啟選單',
  closeMenu: '關閉選單',
  close: '關閉',
  first: '先 手',
  second: '後 手',
  // Menu
  restart: '重新開始',
  rollFirst: '擲骰定先手',
  history: '紀錄',
  settings: '設定',
  help: '說明',
  undo: '復原',
  // History entries
  newGame: '—— 新對局 ——',
  logChange: (name: string, from: number, to: number, diff: string) => `${name}  ${from} → ${to}（${diff}）`,
  logRoll: (n0: string, a: number, n1: string, b: number, winner: string) =>
    `擲骰定先手：${n0} ${a} vs ${n1} ${b} → ${winner} 先手`,
  logHand: (size: number, count: number, picked: number[]) =>
    `手牌 ${size} 張中選 ${count} 張 → 第 ${picked.join('、')} 張`,
  // Settings
  countingMode: '計算方式',
  damageMode: '傷害累計',
  lifeMode: '生命倒數',
  startLife: '起始生命',
  applyHint: '變更計算方式或起始生命後，請按「重新開始」套用。',
  topPlayer: '上方玩家',
  bottomPlayer: '下方玩家',
  element: '屬性',
  background: '背景照片',
  choosePhoto: '選擇照片',
  changePhoto: '更換照片',
  removePhoto: '移除',
  photoTint: '疊上屬性顏色',
  photoFailed: '無法讀取這張照片，請換一張試試。',
  keepAwake: '螢幕保持常亮',
  haptics: '觸覺回饋',
  defaultName: (n: number) => `玩家 ${n}`,
  elements: { fire: '火', water: '水', wind: '風', arcane: '秘', astra: '星', luxem: '光', umbra: '影', norm: '無' } as Record<
    string,
    string
  >,
  // History sheet
  clear: '清除',
  noHistory: '還沒有紀錄。',
  // Hand picker
  handTitle: '隨機選手牌',
  handSize: '手牌張數',
  pickHowMany: '要選幾張',
  pickN: (n: number) => `選 ${n} 張`,
  pickedResult: (picked: number[]) => `第 ${picked.join('、')} 張`,
  pickPrompt: '按下方按鈕抽選',
  numberingHint: '由左至右編號（以手牌持有者展示的方向為準）',
  rollPick: (n: number) => `擲骰選 ${n} 張`,
  // Help
  helpLines: [
    '點數字左半邊 −1、右半邊 +1；按住不放會連續增減。',
    '上方玩家的畫面是倒過來的，方便面對面遊玩。',
    '數字旁出現的 +N / −N 是這一波的變化量，停手約 2 秒後會寫進「紀錄」。',
    '預設為「傷害累計」：Grand Archive 的勇者是累積傷害，達到勇者生命值即落敗。也可以在設定改成生命倒數。',
    '中間的圓形按鈕：外圈是重新開始、擲骰定先手；內圈是紀錄、設定、說明、復原。',
    '角落的「選牌」：設定對手手牌張數與要選的張數（1–4），擲骰後會標出被選中的位置（由左至右編號）。',
    '下方的「指示物」用 − / + 記錄指示物數量，按「重新開始」會歸零。',
  ],
};

export type Strings = typeof zh;

const en: Strings = {
  modeDamage: 'DAMAGE',
  modeLife: 'LIFE',
  pickCards: 'Pick',
  pickCardsA11y: 'Pick random cards',
  counters: 'COUNTERS',
  counterPlus: 'Add a counter',
  counterMinus: 'Remove a counter',
  plusOne: 'Plus one',
  minusOne: 'Minus one',
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  close: 'Close',
  first: 'FIRST',
  second: 'SECOND',
  restart: 'New Game',
  rollFirst: "Who's First",
  history: 'Log',
  settings: 'Settings',
  help: 'Help',
  undo: 'Undo',
  newGame: '—— New game ——',
  logChange: (name, from, to, diff) => `${name}  ${from} → ${to} (${diff})`,
  logRoll: (n0, a, n1, b, winner) => `First player roll: ${n0} ${a} vs ${n1} ${b} → ${winner} goes first`,
  logHand: (size, count, picked) => `Picked ${count} of ${size} cards → #${picked.join(', #')}`,
  countingMode: 'COUNTING',
  damageMode: 'Damage',
  lifeMode: 'Life',
  startLife: 'Starting life',
  applyHint: 'After changing the counting mode or starting life, tap "New Game" to apply it.',
  topPlayer: 'TOP PLAYER',
  bottomPlayer: 'BOTTOM PLAYER',
  element: 'ELEMENT',
  background: 'BACKGROUND PHOTO',
  choosePhoto: 'Choose photo',
  changePhoto: 'Change photo',
  removePhoto: 'Remove',
  photoTint: 'Element colour tint',
  photoFailed: "Couldn't open that photo. Please try another one.",
  keepAwake: 'Keep screen on',
  haptics: 'Haptic feedback',
  defaultName: (n) => `Player ${n}`,
  elements: {
    fire: 'Fire',
    water: 'Water',
    wind: 'Wind',
    arcane: 'Arcane',
    astra: 'Astra',
    luxem: 'Luxem',
    umbra: 'Umbra',
    norm: 'Norm',
  },
  clear: 'Clear',
  noHistory: 'No entries yet.',
  handTitle: 'Pick Random Cards',
  handSize: 'Cards in hand',
  pickHowMany: 'Cards to pick',
  pickN: (n) => `Pick ${n}`,
  pickedResult: (picked) => `${picked.length > 1 ? 'Cards' : 'Card'} #${picked.join(', #')}`,
  pickPrompt: 'Tap below to pick',
  numberingHint: 'Numbered left to right, as the hand owner holds the cards',
  rollPick: (n) => `Pick ${n} at random`,
  helpLines: [
    'Tap the left half of a number for −1, the right half for +1. Hold to keep counting.',
    'The top player’s half is upside down, so you can play face to face.',
    'The +N / −N next to a number is the current change. About 2 seconds after you stop, it is written to the Log.',
    'Damage mode is the default: Grand Archive champions take damage, and lose when it reaches their life. You can switch to counting life down in Settings.',
    'Centre button: the outer ring has New Game and Who’s First; the inner ring has Log, Settings, Help and Undo.',
    'Pick (in the corner): set how many cards the opponent holds and how many to pick (1–4). The roll marks the chosen positions, numbered left to right.',
    'Counters (at the bottom): use − / + to track counters. New Game resets them to 0.',
  ],
};

const STRINGS: Record<Lang, Strings> = { zh, en };

/** Strings for the phone's current language; re-renders if the language changes while the app is open. */
export function useStrings(): Strings {
  return STRINGS[pickLang(useLocales())];
}

/**
 * A player's name on the board and in history ("玩家 1", "Player 2"). Names aren't customisable.
 * The phone's owner sits at the bottom (index 1) and is Player 1; the opponent on top (index 0) is Player 2.
 */
export const playerName = (t: Strings, index: number) => t.defaultName(index === 1 ? 1 : 2);
