'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  CATEGORIES,
  addTransaction,
  removeTransaction,
  totalForMonth,
  byCategory,
  monthsAvailable,
  formatAmount,
  parseAmount,
  formatMonth,
  validateTransaction,
} = require('../src/core/ledger.js');

function sample() {
  return [
    { id: 'a', amount: 1550, category: 'food', note: 'Lunch', date: '2026-01-05' },
    { id: 'b', amount: 2000, category: 'transport', note: 'Train pass', date: '2026-01-20' },
    { id: 'c', amount: 500, category: 'food', note: 'Coffee', date: '2026-02-01' },
    { id: 'd', amount: 1000, category: 'fun', note: 'Cinema', date: '2026-03-15' },
  ];
}

test('addTransaction appends a normalized copy without mutating the input', () => {
  const original = Object.freeze(sample());
  const snapshot = JSON.parse(JSON.stringify(original));
  const next = addTransaction(original, {
    id: 'new',
    amount: 1299,
    category: 'home',
    note: '  Internet bill  ',
    date: '2026-03-02',
  });
  assert.equal(next.length, original.length + 1);
  assert.deepEqual(next[next.length - 1], {
    id: 'new',
    amount: 1299,
    category: 'home',
    note: 'Internet bill',
    date: '2026-03-02',
  });
  assert.deepEqual(original, snapshot);
  assert.notEqual(next, original);
});

test('removeTransaction filters by id and leaves the original untouched', () => {
  const original = Object.freeze(sample());
  const next = removeTransaction(original, 'b');
  assert.deepEqual(next.map((item) => item.id), ['a', 'c', 'd']);
  assert.equal(original.length, 4);
  assert.notEqual(next, original);
});

test('totalForMonth filters by YYYY-MM and can total everything', () => {
  const transactions = sample();
  assert.equal(totalForMonth(transactions, '2026-01'), 3550);
  assert.equal(totalForMonth(transactions, '2026-02'), 500);
  assert.equal(totalForMonth(transactions, '2026-04'), 0);
  assert.equal(totalForMonth(transactions, null), 5050);
  assert.equal(totalForMonth(transactions, 'all'), 5050);
});

test('byCategory groups, sorts and reports stable percentages', () => {
  const january = [
    { id: 'a', amount: 700, category: 'food', note: '', date: '2026-01-05' },
    { id: 'b', amount: 2000, category: 'transport', note: '', date: '2026-01-06' },
    { id: 'c', amount: 500, category: 'food', note: '', date: '2026-01-07' },
    { id: 'd', amount: 800, category: 'fun', note: '', date: '2026-01-08' },
    { id: 'e', amount: 9999, category: 'home', note: '', date: '2026-02-01' },
  ];
  assert.deepEqual(byCategory(january, '2026-01'), [
    {
      id: 'transport',
      label: 'Transport',
      color: '#457B9D',
      total: 2000,
      percentage: 50,
    },
    {
      id: 'food',
      label: 'Food & Drink',
      color: '#E76F51',
      total: 1200,
      percentage: 30,
    },
    {
      id: 'fun',
      label: 'Fun & Leisure',
      color: '#F4A261',
      total: 800,
      percentage: 20,
    },
  ]);
  assert.deepEqual(byCategory(january, '2026-04'), []);
});

test('monthsAvailable returns unique months newest first, formatMonth labels them', () => {
  const transactions = sample();
  assert.deepEqual(monthsAvailable(transactions), ['2026-03', '2026-02', '2026-01']);
  assert.deepEqual(monthsAvailable([]), []);
  assert.equal(formatMonth('2026-03'), 'March 2026');
});

test('formatAmount and parseAmount round-trip cents', () => {
  assert.equal(formatAmount(1234), '$12.34');
  assert.equal(formatAmount(5), '$0.05');
  assert.equal(formatAmount(-75), '-$0.75');
  assert.equal(formatAmount(123456, { currency: 'EUR', locale: 'de-DE' }), '1.234,56\u00A0€');
  assert.equal(parseAmount('12.34'), 1234);
  assert.equal(parseAmount('12'), 1200);
  assert.equal(parseAmount(' 0.07 '), 7);
  assert.equal(parseAmount('12.345'), null);
  assert.equal(parseAmount('-4'), null);
  assert.equal(parseAmount('abc'), null);
});

test('validation rejects invalid input, unknown categories and duplicate ids', () => {
  assert.deepEqual(
    validateTransaction({
      id: 'x',
      amount: 100,
      category: 'food',
      note: '',
      date: '2026-02-30',
    }),
    ['Date must be a real calendar date in YYYY-MM-DD format.'],
  );
  assert.ok(
    validateTransaction({
      id: 'x',
      amount: 0,
      category: 'nope',
      note: 42,
      date: '2026-01-01',
    }).length >= 3,
  );
  assert.throws(
    () => addTransaction(sample(), { id: 'a', amount: 100, category: 'food', note: '', date: '2026-01-01' }),
    /already exists/,
  );
  assert.ok(CATEGORIES.some((category) => category.id === 'other'));
});
