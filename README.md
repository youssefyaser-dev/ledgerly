# Ledgerly

Double-entry bookkeeping in a small library: accounts, balanced journal entries, a trial balance, an income and balance summary, and a running-balance register. A static page renders the books of a fictional design studio.

![Trial balance](docs/screenshots/books.png)

## Rules it enforces
- Money is stored as integer cents, so totals never drift (`0.1 + 0.2` is exactly 30 cents).
- An entry must have two or more lines, each a debit or a credit, and debits must equal credits. Otherwise nothing is posted and the error shows both totals.
- Entries are never edited. `void(id)` posts a reversing entry and marks the original.
- Balances follow each account type: assets and expenses grow with debits, liabilities, equity and income with credits.

```js
import { Ledger } from './src/ledger.js';
const l = new Ledger();
l.open('1000', 'Cash', 'asset'); l.open('4000', 'Sales', 'income');
l.post('2026-11-01', 'Cash sale', [{ account: '1000', debit: 120 }, { account: '4000', credit: 120 }]);
l.trialBalance().balanced;          // true
l.statement().net;                  // 12000 (cents)
l.balance('1000', { upTo: '2026-11-30' });
```

![Dark](docs/screenshots/books-dark.png)

## Run and test
```
npm start      # http://localhost:8740
npm test
```
MIT licensed. The sample company and invoices are made up.
