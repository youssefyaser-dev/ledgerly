// Double-entry ledger. Amounts are integer cents so sums never drift.
export class LedgerError extends Error {}
export const TYPES = ['asset', 'liability', 'equity', 'income', 'expense'];
const DEBIT_NORMAL = new Set(['asset', 'expense']);

export const toCents = (x) => { if (typeof x === 'number') return Math.round(x * 100); const m = /^-?\d+(\.\d{1,2})?$/.exec(String(x).trim()); if (!m) throw new LedgerError(`Bad amount "${x}"`); return Math.round(parseFloat(x) * 100); };
export const fmt = (c) => (c < 0 ? '-' : '') + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export class Ledger {
  constructor() { this.accounts = new Map(); this.entries = []; }
  open(code, name, type) {
    if (!TYPES.includes(type)) throw new LedgerError(`Unknown account type "${type}"`);
    if (this.accounts.has(code)) throw new LedgerError(`Account ${code} already exists`);
    this.accounts.set(code, { code, name, type });
  }
  // lines: [{account, debit?, credit?}] with amounts as numbers or "12.50" strings
  post(date, memo, lines) {
    if (lines.length < 2) throw new LedgerError('An entry needs at least two lines');
    const out = lines.map((l) => {
      if (!this.accounts.has(l.account)) throw new LedgerError(`Unknown account ${l.account}`);
      const d = toCents(l.debit ?? 0), c = toCents(l.credit ?? 0);
      if (d < 0 || c < 0) throw new LedgerError('Amounts cannot be negative');
      if ((d > 0) === (c > 0)) throw new LedgerError('Each line needs either a debit or a credit');
      return { account: l.account, debit: d, credit: c };
    });
    const dr = out.reduce((s, l) => s + l.debit, 0), cr = out.reduce((s, l) => s + l.credit, 0);
    if (dr !== cr) throw new LedgerError(`Entry does not balance: debits ${fmt(dr)} vs credits ${fmt(cr)}`);
    const e = { id: this.entries.length + 1, date, memo, lines: out };
    this.entries.push(e); return e;
  }
  void(id, date = null) {
    const e = this.entries.find((x) => x.id === id);
    if (!e) throw new LedgerError(`No entry ${id}`);
    if (e.voided) throw new LedgerError(`Entry ${id} is already voided`);
    e.voided = true;
    const r = this.post(date ?? e.date, `Reversal of #${id}: ${e.memo}`, e.lines.map((x) => ({ account: x.account, debit: x.credit / 100, credit: x.debit / 100 })));
    r.reverses = id; return r;
  }
  balance(code, { upTo = null } = {}) {
    const a = this.accounts.get(code); if (!a) throw new LedgerError(`Unknown account ${code}`);
    let dr = 0, cr = 0;
    for (const e of this.entries) { if (upTo && e.date > upTo) continue; for (const l of e.lines) if (l.account === code) { dr += l.debit; cr += l.credit; } }
    return DEBIT_NORMAL.has(a.type) ? dr - cr : cr - dr;
  }
  trialBalance(opts = {}) {
    const rows = [...this.accounts.values()].sort((a, b) => a.code.localeCompare(b.code)).map((a) => {
      const bal = this.balance(a.code, opts), debitSide = DEBIT_NORMAL.has(a.type) ? bal >= 0 : bal < 0;
      return { ...a, debit: debitSide ? Math.abs(bal) : 0, credit: debitSide ? 0 : Math.abs(bal) };
    });
    const debit = rows.reduce((s, r) => s + r.debit, 0), credit = rows.reduce((s, r) => s + r.credit, 0);
    return { rows, debit, credit, balanced: debit === credit };
  }
  statement(opts = {}) {
    const sum = (t) => [...this.accounts.values()].filter((a) => a.type === t).reduce((s, a) => s + this.balance(a.code, opts), 0);
    const income = sum('income'), expense = sum('expense');
    return { income, expense, net: income - expense, assets: sum('asset'), liabilities: sum('liability'), equity: sum('equity') + income - expense };
  }
  register(code) {
    let run = 0; const a = this.accounts.get(code); if (!a) throw new LedgerError(`Unknown account ${code}`);
    const sign = DEBIT_NORMAL.has(a.type) ? 1 : -1, out = [];
    for (const e of this.entries) for (const l of e.lines) if (l.account === code) { run += sign * (l.debit - l.credit); out.push({ id: e.id, date: e.date, memo: e.memo, debit: l.debit, credit: l.credit, balance: run }); }
    return out;
  }
}
