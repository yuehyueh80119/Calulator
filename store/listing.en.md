# Store listing (English)

> Add this as a second language next to the Traditional Chinese listing in [listing.md](listing.md):
> App Store Connect → the app → add **English (U.S.)**; Play Console → Main store listing → **Manage translations** → add **English (United States)**.
> Players whose phone is set to English see this page; Taiwan keeps the Chinese page.
> As in the Chinese listing, "Grand Archive" stays out of the name, subtitle and keywords (it is a trademark); the description only says the app is made for its players, with an unofficial disclaimer.

---

## Assets

| Use | File | Size |
|---|---|---|
| App Store screenshots (iPhone 6.9") | `store/ios/en/screenshot-1.png` – `screenshot-5.png` | 1320 × 2868 |
| Google Play phone screenshots | `store/android/en/screenshot-1.png` – `screenshot-5.png` | 1080 × 2160 |
| Google Play feature graphic | `store/android/en/feature-graphic.png` | 1024 × 500 |
| Google Play hi-res icon | `store/android/icon-512.png` (same for every language) | 512 × 512 |

Screenshot order and headlines:
1. Face-to-face life counting
2. One menu, readable from both sides
3. Roll a D20 for first player
4. Pick random cards from a hand
5. Eight element colors

---

## App Store (iOS)

**App name** (max 30 characters)
```
Life Sigil: TCG Life Counter
```

**Subtitle** (max 30 characters)
```
Two-player tracker & D20 roll
```

**Promotional text** (max 170 characters, can be changed any time without review)
```
A life counter built for face-to-face card games: the top half flips so both players read it upright. New: pick random cards from a hand with one roll.
```

**Description**
```
Life Sigil is a two-player life counter made for Grand Archive TCG players (unofficial fan tool). Put your phone in the middle of the table, each player reads their own half, and you never need pen and paper again.

◆ Face-to-face counting
• Split screen with the top half flipped, so both players read it upright
• Tap the left half for −1 and the right half for +1; hold to keep counting
• See the running change for each exchange (+3, −5) next to the number
• Counts damage up from 0 by default, or switch to counting life down from a starting total you choose

◆ Roll for first player
• Each side rolls a D20; ties re-roll automatically
• The winner's side lights up in gold, so it's clear who goes first

◆ Pick random cards
• When an effect discards or picks cards at random, set the hand size and how many to pick (1–4)
• One roll marks the chosen positions, and the result goes into the log

◆ Thoughtful details
• The centre menu opens toward both players, so each sees it the right way up
• Every change is logged, and you can undo the last one
• New Game rewinds both numbers to zero with a short animation
• Eight element colors: Fire, Water, Wind, Arcane, Astra, Luxem, Umbra and Norm
• Keeps the screen on, with haptic feedback
• Follows your phone's language: English or Traditional Chinese
• Works fully offline. No sign-up, no ads

This app is an unofficial, fan-made tool. It is not affiliated with, endorsed by or sponsored by Grand Archive or its publisher.
```

**Keywords** (max 100 characters, comma-separated, no spaces)
```
life,counter,tracker,TCG,CCG,card,game,damage,health,dice,d20,roll,first,player,duel,tabletop,hp
```
(Apple doesn't allow other brands' names in keywords, so Grand Archive is left out. Words already in the name and subtitle, like "Sigil", don't need repeating.)

**Category**: primary Utilities, secondary Entertainment

**Age rating**: answer "None" to every question; expected 4+

**App Privacy**: Data is collected; only the two types expo-updates sends when it checks for updates (per [Expo's guidance](https://docs.expo.dev/eas-update/store-privacy-declarations/)). Privacy labels are set once for the app, not per language; see [listing.md](listing.md).
- Identifiers → Device ID: App Functionality, Analytics; not linked to the user; not used for tracking
- Diagnostics → Crash Data: App Functionality; not linked to the user; not used for tracking

**Other required fields** (App Store Connect sets the two URLs per language, so use the English pages here)
- Privacy Policy URL: `https://yuehyueh80119.github.io/Calulator/en/privacy.html`
- Support URL: `https://yuehyueh80119.github.io/Calulator/en/`
- Copyright: `2026 Life Sigil`

---

## Google Play (Android)

**App name** (max 30 characters)
```
Life Sigil: TCG Life Counter
```

**Short description** (max 80 characters)
```
Face-to-face life counter with D20 first-player roll. Offline, free, no ads.
```

**Full description** (max 4000 characters)
Same as the App Store description above; copy it as is.

Category, content rating, data safety, target audience and the other answers are set once for the app, not per language; see [listing.md](listing.md).

Google Play has a single privacy policy URL for every language. Keep the Chinese page there (`https://yuehyueh80119.github.io/Calulator/privacy.html`): it has an English summary and links to the full English version.

---

## Before you publish abroad

- **Countries**: App Store Connect → Pricing and Availability; Play Console → Production → Countries / regions. Mainland China needs an ICP filing on the App Store, so leave it out unless you have one.
- **EU trader status**: both stores ask you to declare under the EU Digital Services Act whether you are a trader. If you are, your contact details are shown publicly; if you skip it, the app is not listed in the EU.
- **Privacy and support pages**: English versions are in `docs/en/`, and they go live with GitHub Pages once pushed.
