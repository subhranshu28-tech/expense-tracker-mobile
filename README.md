# Expense Tracker Mobile (Expo / React Native)

A portfolio-grade, local-first expense tracker written as an Expo React Native app. It keeps transaction logic pure and unit-testable while the UI stays idiomatic with hooks, `StyleSheet`, and `FlatList`.

## Problem

Tracking small daily expenses is easy to abandon when entry is slow or totals are unclear. This app provides a lightweight flow: add a transaction, review monthly totals, and inspect category breakdowns with persistent local data.

## Features

- Add transactions with amount, category, note, and date
- Basic input validation (positive amount, known category, real `YYYY-MM-DD` date, note length)
- Delete transactions
- Monthly total and all-time total
- Category breakdown bars with percentage share
- Filter by month (`All` + months present in data)
- Persistence via `@react-native-async-storage/async-storage` with a safe in-memory fallback
- Empty states for no transactions / no category data
- Simple custom state-based navigation (no `react-navigation` dependency)

## Stack

- Expo SDK 52-era package set (declared, not installed in this environment)
- React 18 / React Native 0.76
- AsyncStorage for persistence
- Node built-in test runner (`node --test`) for pure logic tests

## Exact quickstart commands

> Expo **cannot be launched in this environment** because the Expo/React Native toolchain and mobile runtimes are not installed. The commands below are the intended commands on a machine with Node/npm and Expo tooling available.

```bash
# From this directory
npm install
npm run start      # Expo dev server
npm run android    # Android target (requires Android setup)
npm run ios        # iOS target (requires macOS/Xcode setup)
```

## Test command

The pure ledger core is runnable here:

```bash
node --test
```

## File map / architecture

```text
expense-tracker-mobile/
├── App.jsx                       # App shell, hydration/persistence, simple screen state navigation
├── app.json                      # Expo app config
├── babel.config.js               # Babel preset for Expo
├── package.json                  # Dependencies/scripts (declared)
├── README.md
├── .gitignore
├── src/
│   ├── core/
│   │   └── ledger.js             # Pure business logic: validation, totals, categories, formatting
│   ├── storage.js                # AsyncStorage wrapper with safe in-memory fallback
│   ├── components/
│   │   ├── AmountBadge.jsx       # Total badge UI
│   │   └── CategoryBar.jsx       # Category progress/breakdown row
│   └── screens/
│       ├── TransactionsScreen.jsx  # List, month filter, delete, empty state, navigation actions
│       ├── AddTransactionScreen.jsx# Form + validation feedback
│       └── CategoriesScreen.jsx    # Category breakdown view
└── tests/
    └── ledger.test.js            # node --test unit tests for pure ledger logic
```

### Separation of concerns

- `src/core/ledger.js` has **no React/React Native imports**. It uses integer cents to avoid floating-point drift and exports pure functions: `addTransaction`, `removeTransaction`, `totalForMonth`, `byCategory`, `monthsAvailable`, `formatAmount`.
- Screens/components handle rendering and user interaction; they call pure core functions for calculations and formatting.
- `src/storage.js` isolates persistence concerns and degrades safely when AsyncStorage is unavailable.

## Usage notes

- Amounts are entered as decimal dollars (e.g. `12.34`) and stored internally as integer cents.
- Categories are a shared constant in `src/core/ledger.js` (`CATEGORIES`) used by UI and validation.
- Month filter uses `YYYY-MM` keys derived from transaction dates.
- Deleting a transaction is immediate and persisted on the next save effect.

## Environment verification notes

- **Verified here:** `node --test` passes for `tests/ledger.test.js` (pure logic).
- **Not verifiable here:** Expo app launch, native rendering, AsyncStorage runtime behavior on device/simulator, bundling, and platform-specific UI. No packages were installed and no network calls were made.
- JSX was reviewed for obvious syntax/runtime issues, but only the pure Node-tested core has executable verification in this environment.

## Realistic next steps

1. Add edit transaction flow and swipe-to-delete with undo.
2. Add chart visualization (monthly trend line) and export to CSV.
3. Add category budgets with over-budget warnings.
4. Add React Navigation tabs/stack and deep-linking once dependencies are installable.
5. Add integration/UI tests with React Native Testing Library in a CI environment that can install packages.
