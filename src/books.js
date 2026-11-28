import { Ledger } from './ledger.js';
// A small chart of accounts and a month of activity for a fictional design studio.
export function sampleBooks() {
  const l = new Ledger();
  [['1000', 'Cash', 'asset'], ['1100', 'Accounts receivable', 'asset'], ['1500', 'Equipment', 'asset'], ['2000', 'Accounts payable', 'liability'], ['3000', 'Owner equity', 'equity'], ['4000', 'Design revenue', 'income'], ['5000', 'Software and hosting', 'expense'], ['5100', 'Rent', 'expense'], ['5200', 'Contractors', 'expense']].forEach((a) => l.open(...a));
  l.post('2026-11-01', 'Owner deposit', [{ account: '1000', debit: 12000 }, { account: '3000', credit: 12000 }]);
  l.post('2026-11-02', 'Laptop purchase', [{ account: '1500', debit: 2400 }, { account: '1000', credit: 2400 }]);
  l.post('2026-11-03', 'Studio rent', [{ account: '5100', debit: 900 }, { account: '1000', credit: 900 }]);
  l.post('2026-11-06', 'Invoice 1001, Nile Bakery branding', [{ account: '1100', debit: 3200 }, { account: '4000', credit: 3200 }]);
  l.post('2026-11-10', 'Hosting and design tools', [{ account: '5000', debit: 148.5 }, { account: '2000', credit: 148.5 }]);
  l.post('2026-11-14', 'Payment received, invoice 1001', [{ account: '1000', debit: 3200 }, { account: '1100', credit: 3200 }]);
  l.post('2026-11-18', 'Illustrator, packaging work', [{ account: '5200', debit: 650 }, { account: '1000', credit: 650 }]);
  l.post('2026-11-22', 'Invoice 1002, Delta Pharmacy signage', [{ account: '1100', debit: 1850 }, { account: '4000', credit: 1850 }]);
  return l;
}
