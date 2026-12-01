# GA 計血器 — Grand Archive Life Counter

用 React Native（Expo）做的 Grand Archive 雙人計血器，深色＋金色細線的質感風格，數字使用 Cinzel 字體。

## 功能
- 上下分割畫面，上方玩家畫面倒轉，面對面使用
- 點左半邊 −1、右半邊 +1，按住連續增減；旁邊顯示本波變化量（+N / −N）
- 預設「傷害累計」（從 0 往上，符合 GA 勇者累積傷害），可在設定切換為「生命倒數」
- 勇者等級 Lv 0–3 標記
- 中間圓形按鈕選單（上下對稱雙扇形，兩位玩家各自正向閱讀）：重新開始、擲骰定先手（D20，贏家金色光芒特效）、設定、說明、復原
- 扇形內圈工具：骰子（D6 / D20 / 硬幣，以及「隨機選手牌」：對手 N 張手牌中隨機選 1–3 張）、紀錄、卡牌搜尋（開啟 GA 官方卡牌資料庫）
- 骰子、紀錄、設定、說明視窗會朝向按下按鈕的玩家
- 自訂玩家名稱與屬性配色（火、水、風、秘、星、光、影、無）、螢幕常亮、觸覺回饋，狀態自動儲存

## 執行
```bash
npm install
npx expo start
```
用手機的 **Expo Go** 掃 QR code 即可在 iPhone / Android 上執行。
發佈到 App Store / Google Play 可使用 `npx eas-cli@latest build`。

## 打包成 iPhone App（EAS Build）

需要：Expo 帳號（免費）＋ Apple Developer Program（每年 US$99）。不需要 Mac。

```bash
npm install
npx eas-cli@latest login                  # 登入 Expo 帳號
npx eas-cli@latest init                   # 第一次：建立 EAS 專案
npx eas-cli@latest build -p ios --profile production   # 雲端打包，過程中登入 Apple 帳號，憑證自動處理
npx eas-cli@latest submit -p ios --latest # 上傳到 App Store Connect / TestFlight
```

上傳後在 iPhone 安裝 **TestFlight** App，就能安裝 GA 計血器。

只想裝在自己的手機（不經 TestFlight）：
```bash
npx eas-cli@latest device:create          # 用 iPhone 開啟產生的連結，註冊裝置
npx eas-cli@latest build -p ios --profile preview      # 完成後用 iPhone 掃 QR code 安裝
```
