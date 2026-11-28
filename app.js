import { fmt } from './src/ledger.js';
import { sampleBooks } from './src/books.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const L = sampleBooks();
const tb = L.trialBalance(), s = L.statement();
$('tb').querySelector('tbody').innerHTML = tb.rows.map((r) => `<tr><td>${r.code}</td><td>${esc(r.name)}</td><td class="n">${r.debit ? fmt(r.debit) : ''}</td><td class="n">${r.credit ? fmt(r.credit) : ''}</td></tr>`).join('');
$('tb').querySelector('tfoot').innerHTML = `<tr><td></td><td>Total</td><td class="n">${fmt(tb.debit)}</td><td class="n">${fmt(tb.credit)}</td></tr>`;
$('bal').textContent = tb.balanced ? 'Books balance' : 'Out of balance'; $('bal').classList.toggle('bad', !tb.balanced);
$('k1').textContent = fmt(s.income); $('k2').textContent = fmt(s.expense); $('k3').textContent = fmt(s.net);
$('acct').innerHTML = [...L.accounts.values()].map((a) => `<option value="${a.code}">${a.code} ${esc(a.name)}</option>`).join('');
function reg() { $('reg').querySelector('tbody').innerHTML = L.register($('acct').value).map((r) => `<tr><td>${r.date.slice(5)}</td><td>${esc(r.memo)}</td><td class="n">${fmt(r.balance)}</td></tr>`).join(''); }
$('acct').onchange = reg; reg();
$('jr').innerHTML = L.entries.map((e) => `<div class="e"><b>#${e.id}</b><b>${e.date}</b><div>${esc(e.memo)}${e.lines.map((l) => `<small>${l.debit ? 'Dr' : 'Cr'} ${l.account} ${esc(L.accounts.get(l.account).name)} ${fmt(l.debit || l.credit)}</small>`).join('')}</div></div>`).join('');
$('theme').onclick = () => { const d = document.documentElement; d.dataset.theme = d.dataset.theme === 'dark' ? '' : 'dark'; };
window.__ready = true;
