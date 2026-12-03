import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import TransactionsScreen from './src/screens/TransactionsScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import CategoriesScreen from './src/screens/CategoriesScreen';
import { validateTransaction } from './src/core/ledger';
import { loadTransactions, saveTransactions } from './src/storage';

export default function App() {
  const [screen, setScreen] = useState('transactions');
  const [transactions, setTransactions] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const loaded = await loadTransactions();
      if (mounted) {
        const valid = Array.isArray(loaded)
          ? loaded.filter((item) => validateTransaction(item).length === 0)
          : [];
        setTransactions(valid);
        setHydrated(true);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveTransactions(transactions);
  }, [transactions, hydrated]);

  function handleAddTransaction(transaction) {
    setTransactions((current) => [...current, transaction]);
    setSelectedMonth(transaction.date.slice(0, 7));
    setScreen('transactions');
  }

  function handleDeleteTransaction(id) {
    setTransactions((current) => current.filter((item) => item.id !== id));
  }

  if (!hydrated) {
    return (
      <View style={styles.loading}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color="#1B4332" />
      </View>
    );
  }

  if (screen === 'add') {
    return <AddTransactionScreen onSave={handleAddTransaction} onCancel={() => setScreen('transactions')} />;
  }

  if (screen === 'categories') {
    return (
      <CategoriesScreen
        transactions={transactions}
        selectedMonth={selectedMonth}
        onBack={() => setScreen('transactions')}
      />
    );
  }

  return (
    <TransactionsScreen
      transactions={transactions}
      selectedMonth={selectedMonth}
      onSelectMonth={setSelectedMonth}
      onDeleteTransaction={handleDeleteTransaction}
      onNavigate={setScreen}
    />
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7F2',
  },
});
