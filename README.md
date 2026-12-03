# Life Sigil — TCG 雙人計血器

用 React Native（Expo）做的雙人計血器，為 Grand Archive TCG 玩家打造（非官方），深色＋金色細線的質感風格，數字使用 Cinzel 字體。

## 功能
- 上下分割畫面，上方玩家畫面倒轉，面對面使用
- 點左半邊 −1、右半邊 +1，按住連續增減；旁邊顯示本波變化量（+N / −N）
- 預設「傷害累計」（從 0 往上，符合 GA 勇者累積傷害），可在設定切換為「生命倒數」
- 每位玩家角落有「選牌」按鈕：對手 N 張手牌中隨機選 1–4 張（視窗朝向按下的玩家）
- 中間圓形按鈕選單（上下對稱雙扇形，兩位玩家各自正向閱讀）：外圈「重新開始」（數字倒轉歸零＋金色光掃過的動畫）「擲骰定先手」（D20，贏家金色光芒特效），內圈「紀錄」「設定」「說明」「復原」
- 紀錄、設定、說明、選牌視窗會朝向按下按鈕的玩家
- 屬性配色（火、水、風、秘、星、光、影、無、Crux、Exia）、螢幕常亮、觸覺回饋，狀態自動儲存

## 執行
```bash
npm install
npx expo start
```
用手機的 **Expo Go** 掃 QR code 即可在 iPhone / Android 上執行。
發佈到 App Store / Google Play 可使用 `npx eas-cli@latest build`。

## 商店上架

截圖、主視覺圖與文案都在 [store/listing.md](store/listing.md)。
上架國外用的英文版文案在 [store/listing.en.md](store/listing.en.md)，英文截圖與主視覺圖在 `store/ios/en/` 和 `store/android/en/`。

## 打包成 iPhone App（EAS Build）

需要：Expo 帳號（免費）＋ Apple Developer Program（每年 US$99）。不需要 Mac。

```bash
npm install
npx eas-cli@latest login                  # 登入 Expo 帳號
npx eas-cli@latest init                   # 第一次：建立 EAS 專案
npx eas-cli@latest build -p ios --profile production   # 雲端打包，過程中登入 Apple 帳號，憑證自動處理
npx eas-cli@latest submit -p ios --latest # 上傳到 App Store Connect / TestFlight
```

上傳後在 iPhone 安裝 **TestFlight** App，就能安裝 Life Sigil。

只想裝在自己的手機（不經 TestFlight）：
```bash
npx eas-cli@latest device:create          # 用 iPhone 開啟產生的連結，註冊裝置
npx eas-cli@latest build -p ios --profile preview      # 完成後用 iPhone 掃 QR code 安裝
```

## Android 測試安裝

最快：Android 手機安裝 **Expo Go**，電腦執行 `npx expo start`，用 Expo Go 掃 QR code。

直接安裝 APK（只需要免費的 Expo 帳號，不用 Google 開發者帳號）：
```bash
npx eas-cli@latest build -p android --profile preview
```
打包完成後用 Android 手機打開下載連結（或掃 QR code）安裝 APK。手機需允許「安裝不明來源的應用程式」。
