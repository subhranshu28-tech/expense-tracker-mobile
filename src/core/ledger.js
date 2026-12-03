'use strict';

/**
 * Pure ledger logic. No React, React Native, or storage imports live here.
 *
 * Amounts are integer cents everywhere in this module. The UI converts the
 * user's "12.34" string with parseAmount() and stores the resulting 1234.
 * Keeping money in integers avoids floating point drift in totals.
 */

const CATEGORIES = Object.freeze([
  Object.freeze({ id: 'food', label: 'Food & Drink', color: '#E76F51' }),
  Object.freeze({ id: 'transport', label: 'Transport', color: '#457B9D' }),
  Object.freeze({ id: 'home', label: 'Home & Bills', color: '#8338EC' }),
  Object.freeze({ id: 'health', label: 'Health', color: '#2A9D8F' }),
  Object.freeze({ id: 'fun', label: 'Fun & Leisure', color: '#F4A261' }),
  Object.freeze({ id: 'other', label: 'Other', color: '#8D99AE' }),
]);

const CATEGORY_BY_ID = new Map(CATEGORIES.map((category) => [category.id, category]));
const MONTH_KEY_RE = /^\d{4}-(0[1-9]|1[0-2])$/;
const DATE_RE = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Convert a decimal string such as "12.30" into integer cents. Returns null when invalid. */
function parseAmount(text) {
  if (typeof text !== 'string') return null;
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim());
  if (!match) return null;
  const dollars = Number(match[1]);
  const cents = match[2] === undefined ? 0 : Number(match[2].padEnd(2, '0'));
  const total = dollars * 100 + cents;
  return Number.isSafeInteger(total) ? total : null;
}

/** Format integer cents as a currency string, e.g. 1234 -> "$12.34". */
function formatAmount(cents, options = {}) {
  if (!Number.isSafeInteger(cents)) {
    throw new TypeError('formatAmount expects an integer number of cents');
  }
  const formatter = new Intl.NumberFormat(options.locale || 'en-US', {
    style: 'currency',
    currency: options.currency || 'USD',
  });
  return formatter.format(cents / 100);
}

function isValidDate(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** Return a list of human-readable problems; an empty list means the transaction is valid. */
function validateTransaction(transaction) {
  if (!transaction || typeof transaction !== 'object' || Array.isArray(transaction)) {
    return ['Transaction must be an object.'];
  }
  const errors = [];
  if (typeof transaction.id !== 'string' || transaction.id.trim().length === 0) {
    errors.push('A transaction id is required.');
  }
  if (!Number.isSafeInteger(transaction.amount) || transaction.amount <= 0) {
    errors.push('Amount must be a positive whole number of cents.');
  }
  if (!CATEGORY_BY_ID.has(transaction.category)) {
    errors.push('Choose a known category.');
  }
  if (typeof transaction.note !== 'string' || transaction.note.length > 120) {
    errors.push('Note must be text of at most 120 characters.');
  }
  if (!isValidDate(transaction.date)) {
    errors.push('Date must be a real calendar date in YYYY-MM-DD format.');
  }
  return errors;
}

function assertTransactionList(transactions) {
  if (!Array.isArray(transactions)) {
    throw new TypeError('Expected an array of transactions.');
  }
}

/** Return a NEW array with the validated transaction appended. */
function addTransaction(transactions, transaction) {
  assertTransactionList(transactions);
  const errors = validateTransaction(transaction);
  if (errors.length > 0) {
    throw new Error(`Invalid transaction: ${errors.join(' ')}`);
  }
  if (transactions.some((item) => item.id === transaction.id)) {
    throw new Error(`A transaction with id "${transaction.id}" already exists.`);
  }
  const normalized = {
    id: transaction.id.trim(),
    amount: transaction.amount,
    category: transaction.category,
    note: transaction.note.trim(),
    date: transaction.date,
  };
  return transactions.concat(normalized);
}

/** Return a NEW array without the given id; the input is never mutated. */
function removeTransaction(transactions, id) {
  assertTransactionList(transactions);
  return transactions.filter((transaction) => transaction.id !== id);
}

function matchesMonth(transaction, monthKey) {
  if (monthKey === null || monthKey === undefined || monthKey === 'all') return true;
  if (typeof monthKey !== 'string' || !MONTH_KEY_RE.test(monthKey)) {
    throw new TypeError('monthKey must be "YYYY-MM", "all", or null.');
  }
  return transaction.date.slice(0, 7) === monthKey;
}

/** Sum cents for one month, or for every month when monthKey is null / 'all'. */
function totalForMonth(transactions, monthKey) {
  assertTransactionList(transactions);
  return transactions.reduce(
    (sum, transaction) => (matchesMonth(transaction, monthKey) ? sum + transaction.amount : sum),
    0,
  );
}

/**
 * Category breakdown for one month (or all months). Each entry has a stable
 * shape: { id, label, color, total, percentage }, sorted by total descending.
 */
function byCategory(transactions, monthKey) {
  assertTransactionList(transactions);
  const totals = new Map();
  let overall = 0;
  for (const transaction of transactions) {
    if (!matchesMonth(transaction, monthKey)) continue;
    totals.set(transaction.category, (totals.get(transaction.category) || 0) + transaction.amount);
    overall += transaction.amount;
  }
  return Array.from(totals, ([id, total]) => {
    const category = CATEGORY_BY_ID.get(id);
    return {
      id,
      label: category ? category.label : id,
      color: category ? category.color : '#8D99AE',
      total,
      percentage: overall === 0 ? 0 : Math.round((total / overall) * 100),
    };
  }).sort((a, b) => b.total - a.total || a.id.localeCompare(b.id));
}

/** Unique YYYY-MM keys present in the ledger, newest first. */
function monthsAvailable(transactions) {
  assertTransactionList(transactions);
  const months = new Set(transactions.map((transaction) => transaction.date.slice(0, 7)));
  return Array.from(months).sort().reverse();
}

/** "2026-03" -> "March 2026" for filter chips and headers. */
function formatMonth(monthKey) {
  if (typeof monthKey !== 'string' || !MONTH_KEY_RE.test(monthKey)) {
    throw new TypeError('formatMonth expects a "YYYY-MM" string.');
  }
  const [year, month] = monthKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );
}

module.exports = {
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
  isValidDate,
};
