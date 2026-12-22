'use strict';

function money(raw) {
  const s = String(raw).trim();
  if (!/^\d{1,7}(?:\.\d{1,2})?$/.test(s)) throw Error('Enter an amount from 0 to 9999999.99 with up to two decimal places.');
  const [whole, part = ''] = s.split('.');
  return Number(whole) * 100 + Number(part.padEnd(2, '0'));
}

function line(q, price) {
  if (!/^\d{1,4}$/.test(String(q).trim())) throw Error('Use a whole quantity from 0 to 9999.');
  return Number(q) * money(price);
}

function compare(rows, invoice, receipt) {
  if (!rows.length || rows.length > 100) throw Error('Use 1 to 100 items.');
  const entries = rows.map(([label, q1, p1, q2, p2], i) => {
    const name = label.trim();
    if (!name) throw Error('Name item ' + (i + 1) + '.');
    const a = line(q1, p1), b = line(q2, p2);
    if (!Number(q1) && !Number(q2)) throw Error('Enter a quantity on at least one side of item ' + (i + 1) + '.');
    const reason = !Number(q1) ? 'Receipt only' : !Number(q2) ? 'Invoice only' :
      [Number(q1) !== Number(q2) && 'Quantity', money(p1) !== money(p2) && 'Price'].filter(Boolean).join(' + ');
    return {name, a, b, diff:b-a, reason};
  });
  function totals([tax, discount, printed], side) {
    const subtotal = entries.reduce((sum, e) => sum + e[side], 0);
    tax = money(tax);
    discount = money(discount);
    printed = money(printed);
    const expected = subtotal + tax - discount;
    if (expected < 0) throw Error('Discount exceeds items plus tax.');
    return {subtotal, tax, discount, printed, expected, gap:printed-expected};
  }
  const a = totals(invoice, 'a'), b = totals(receipt, 'b');
  const changes = entries.filter(e=>e.reason).map(e=>[e.name + ' · ' + e.reason, e.diff]);
  if (a.tax !== b.tax) changes.push(['Tax change', b.tax-a.tax]);
  if (a.discount !== b.discount) changes.push(['Discount change', a.discount-b.discount]);
  if (a.gap) changes.push(['Invoice total discrepancy (reversed)', -a.gap]);
  if (b.gap) changes.push(['Receipt total discrepancy', b.gap]);
  return {entries,a,b,changes,diff:b.printed-a.printed};
}

function format(n, signed=false) {
  return (n<0 ? '−' : signed && n>0 ? '+' : '') + '₹' +
    Math.floor(Math.abs(n)/100).toLocaleString('en-IN') + '.' + String(Math.abs(n)%100).padStart(2,'0');
}

function report(r) {
  return ['SlipCheck | Receipt minus invoice', '',
    ...r.entries.map(e=>e.name+' | '+format(e.a)+' → '+format(e.b)+' | '+format(e.diff,true)),
    ...[r.a,r.b].map((s,i)=>(i?'Receipt':'Invoice')+' | Items '+format(s.subtotal)+' | Tax '+format(s.tax)+' | Discount '+format(s.discount)+' | Calculated '+format(s.expected)+' | Printed '+format(s.printed)),
    '', ...r.changes.map(([reason,n])=>reason+'  '+format(n,true)),
    'Net difference  '+format(r.diff,true), r.changes.length?'Review differences':'All matched'].join('\n');
}
if (typeof module !== 'undefined') module.exports = {money,compare,format,report};
