// Checks the dashboard's calculations against the assessment dataset. Run: node test.js
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const logic = html.match(/<script id="logic">([\s\S]*?)<\/script>/)[1];
const api = new Function(logic + '; return {seed, finance, publication, paymentError};')();

const api2 = new Function(logic + '; return {AS_OF, NEXT, STATUSES};')();
const d = api.seed();

// The assessment PDF's table, row by row: [agreed fee, paid, pending].
const PDF = [[20000,10000,10000],[20000,15000,5000],[20000,18000,2000],[20000,10000,10000],[20000,20000,0],
             [20000,12000,8000],[20000,5000,15000],[20000,16000,4000],[20000,10000,10000],[20000,20000,0]];
api.finance(d).rows.forEach((r, i) => {
  assert.strictEqual(r.name, 'Author ' + String(i + 1).padStart(2, '0'));
  assert.deepStrictEqual([r.fee, r.paid, r.pending], PDF[i], r.name);
});

// Sample dates must be consistent: payments after confirmation, nothing after the as-of date.
for (const p of d.payments) {
  const a = d.authors.find(x => x.name === p.author);
  assert.ok(p.date >= a.confirmed && p.date <= api2.AS_OF, `payment date ${p.date} for ${p.author}`);
  assert.ok(Number.isInteger(p.amount) && p.amount > 0);
}
for (const p of d.papers) {
  assert.ok(api2.STATUSES.includes(p.status), p.id);
  assert.ok(p.updated <= api2.AS_OF, p.id);
}
assert.ok(new Set(d.payments.map(p => p.date.slice(0, 7))).size >= 5, 'dates span several months');
const f = api.finance(d);
assert.deepStrictEqual(f.rows.map(r => r.paid), [10000,15000,18000,10000,20000,12000,5000,16000,10000,20000]);
assert.deepStrictEqual(f.rows.map(r => r.pending), [10000,5000,2000,10000,0,8000,15000,4000,10000,0]);
assert.strictEqual(f.sales, 200000);
assert.strictEqual(f.collected, 136000);
assert.strictEqual(f.pending, 64000);
assert.strictEqual(f.rate, 68);
assert.strictEqual(f.full, 2);
assert.strictEqual(f.partial, 8);
assert.strictEqual(f.months.reduce((t, m) => t + m.sales, 0), 200000);
assert.strictEqual(f.months.reduce((t, m) => t + m.collected, 0), 136000);
assert.strictEqual(f.months.at(-1).outstanding, 64000);

const p = api.publication(d);
assert.strictEqual(p.total, 16);
assert.strictEqual(Object.values(p.n).reduce((a, b) => a + b), 16);
assert.strictEqual(p.acceptance, 60);
assert.strictEqual(p.rejection, 40);
assert.strictEqual(Math.round(p.review * 10) / 10, 36.4);

assert.strictEqual(api.paymentError(d, 'Author 01', 10000, '2026-12-11'), '');
assert.match(api.paymentError(d, 'Author 01', 10001, '2026-12-11'), /more than/);
assert.match(api.paymentError(d, 'Author 05', 1, '2026-12-11'), /paid in full/);
assert.match(api.paymentError(d, 'Author 01', -5, '2026-12-11'), /above/);
assert.match(api.paymentError(d, 'Author 01', 100, '2026-01-01'), /Date/);

console.log('All calculation checks passed.');
console.table(f.months);
