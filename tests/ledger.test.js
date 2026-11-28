import test from 'node:test';
import assert from 'node:assert/strict';
import { Ledger, LedgerError, toCents, fmt } from '../src/ledger.js';
import { sampleBooks } from '../src/books.js';

const base = () => { const l = new Ledger(); l.open('1000', 'Cash', 'asset'); l.open('4000', 'Sales', 'income'); l.open('5000', 'Supplies', 'expense'); return l; };

test('money is exact in cents', () => {
  assert.equal(toCents('19.99'), 1999); assert.equal(toCents(0.1 + 0.2), 30); assert.equal(fmt(123456), '1,234.56'); assert.equal(fmt(-5), '-0.05');
  assert.throws(() => toCents('12.345'), LedgerError); assert.throws(() => toCents('abc'), LedgerError);
});

test('an unbalanced entry is refused', () => {
  const l = base();
  assert.throws(() => l.post('2026-01-01', 'x', [{ account: '1000', debit: 10 }, { account: '4000', credit: 9.99 }]), /does not balance/);
  assert.equal(l.entries.length, 0);
});

test('entry validation', () => {
  const l = base();
  assert.throws(() => l.post('d', 'x', [{ account: '1000', debit: 5 }]), /at least two/);
  assert.throws(() => l.post('d', 'x', [{ account: '9999', debit: 5 }, { account: '1000', credit: 5 }]), /Unknown account/);
  assert.throws(() => l.post('d', 'x', [{ account: '1000', debit: 5, credit: 5 }, { account: '4000', credit: 0 }]), /either a debit or a credit/);
  assert.throws(() => l.open('1000', 'Again', 'asset'), /already exists/);
  assert.throws(() => l.open('2', 'x', 'magic'), /Unknown account type/);
});

test('balances follow the normal side of each account type', () => {
  const l = base(); l.post('d', 'sale', [{ account: '1000', debit: 100 }, { account: '4000', credit: 100 }]); l.post('d', 'buy', [{ account: '5000', debit: 30 }, { account: '1000', credit: 30 }]);
  assert.equal(l.balance('1000'), 7000); assert.equal(l.balance('4000'), 10000); assert.equal(l.balance('5000'), 3000);
});

test('trial balance always balances and can be taken at a date', () => {
  const l = sampleBooks(), tb = l.trialBalance();
  assert.equal(tb.balanced, true); assert.equal(tb.debit, tb.credit);
  const early = l.trialBalance({ upTo: '2026-11-03' });
  assert.equal(early.balanced, true); assert.equal(early.rows.find((r) => r.code === '1000').debit, 870000);
});

test('statement for the sample books', () => {
  const s = sampleBooks().statement();
  assert.equal(s.income, 505000); assert.equal(s.expense, 169850); assert.equal(s.net, 335150);
  assert.equal(s.assets, s.liabilities + s.equity);
});

test('voiding posts a reversal and cannot be repeated', () => {
  const l = base(); l.post('2026-01-01', 'sale', [{ account: '1000', debit: 50.25 }, { account: '4000', credit: 50.25 }]);
  const r = l.void(1, '2026-01-02');
  assert.equal(r.reverses, 1); assert.equal(l.balance('1000'), 0); assert.equal(l.balance('4000'), 0);
  assert.throws(() => l.void(1), /already voided/); assert.throws(() => l.void(99), /No entry/);
});

test('register shows a running balance', () => {
  const r = sampleBooks().register('1000');
  assert.equal(r.at(-1).balance, 1200000 + 320000 - 240000 - 90000 - 65000); assert.equal(r[0].balance, 1200000);
});
