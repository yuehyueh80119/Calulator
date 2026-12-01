# GA 計血器 — Grand Archive Life Counter

用 React Native（Expo）做的 Grand Archive 雙人計血器，深色＋金色細線的質感風格，數字使用 Cinzel 字體。

## 功能
- 上下分割畫面，上方玩家畫面倒轉，面對面使用
- 點左半邊 −1、右半邊 +1，按住連續增減；旁邊顯示本波變化量（+N / −N）
- 預設「傷害累計」（從 0 往上，符合 GA 勇者累積傷害），可在設定切換為「生命倒數」
- 勇者等級 Lv 0–3 標記
- 中間六角形選單（上下對稱雙扇形，兩位玩家各自正向閱讀）：重新開始、擲骰定先手（D20，贏家彩虹特效）、設定、說明、復原
- 扇形內圈工具：骰子（D6 / D20 / 硬幣）、紀錄、卡牌搜尋（開啟 GA 官方卡牌資料庫）
- 骰子、紀錄、設定、說明視窗會朝向按下按鈕的玩家
- 自訂玩家名稱與屬性配色（火、水、風、秘、星、光、影、無）、螢幕常亮、觸覺回饋，狀態自動儲存

## 執行
```bash
npm install
npx expo start
```
用手機的 **Expo Go** 掃 QR code 即可在 iPhone / Android 上執行。
發佈到 App Store / Google Play 可使用 `npx eas-cli@latest build`。
