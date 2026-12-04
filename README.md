# Expense Tracker Mobile

**An Expo / React Native expense tracker with monthly totals, category breakdowns, and local persistence.**

![Expo](https://img.shields.io/badge/expo-~52.0-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/react--native-0.76-61DAFB?logo=react&logoColor=black)
![Tests](https://img.shields.io/badge/tests-node%20--test-4c1)

A small mobile-first expense tracker built with Expo and React Native. It records transactions, groups them by month, shows category totals, and stores everything on-device with AsyncStorage. The money and reporting logic is kept in a pure module, so it can be tested with Node's built-in test runner without a simulator.

## Highlights

- Add and remove transactions with amount, category, note, and date
- Monthly totals and per-category breakdowns
- Six categories: Food & Drink, Transport, Home & Bills, Health, Fun & Leisure, Other
- Amounts stored as **integer cents** to avoid floating-point drift
- AsyncStorage persistence with an in-memory fallback if the storage bridge is unavailable
- Pure ledger core with no React or storage imports
- Three screens: Transactions, Add Transaction, Categories

## Quick start

Requires **Node.js 18+** and the Expo tooling that ships with the project.

```bash
npm install
npm start          # Expo dev server
npm run android    # open on Android
npm run ios        # open on iOS (macOS)
```

Run the ledger tests:

```bash
npm test
```

## Usage

1. Open the **Add** screen and enter an amount such as `12.34`.
2. Pick a category, add an optional note, and choose a date.
3. The **Transactions** screen lists entries for the selected month.
4. The **Categories** screen shows where the month's spending went.

Amounts are parsed from decimal strings into cents (`"12.34"` → `1234`) before they ever reach storage, and formatted back for display.

## Project layout

```
expense-tracker-mobile/
├── App.jsx                     # Navigation and app shell
├── src/
│   ├── core/ledger.js          # Pure money + reporting logic (CommonJS)
│   ├── storage.js              # AsyncStorage wrapper with memory fallback
│   ├── screens/
│   │   ├── TransactionsScreen.jsx
│   │   ├── AddTransactionScreen.jsx
│   │   └── CategoriesScreen.jsx
│   └── components/
│       ├── AmountBadge.jsx
│       └── CategoryBar.jsx
└── tests/ledger.test.js        # node --test coverage for the ledger core
```

## Configuration

This is a client-only app; there are no server URLs or secrets to configure. Transaction data stays on the device under the AsyncStorage key `expense-tracker.transactions.v1`.

## Notes and limitations

- Data is **local to one device**; there is no cloud sync or account system.
- The automated tests cover the pure ledger module, not the React Native UI.
- `npm test` runs the ledger suite with Node's test runner, so it works without installing an emulator.
- The in-memory fallback keeps the UI usable in tests or when storage is unavailable, but those changes are not durable.

---

Part of [@subhranshu28-tech](https://github.com/subhranshu28-tech)'s project collection.
